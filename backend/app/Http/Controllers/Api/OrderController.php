<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\Stock;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class OrderController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        try {
            $query = Order::with(['customer', 'user', 'items.product']);

            if ($request->has('search')) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('id', 'like', "%{$search}%")
                      ->orWhereHas('customer', function ($q) use ($search) {
                          $q->where('name', 'like', "%{$search}%");
                      });
                });
            }

            if ($request->has('status')) {
                $query->where('status', $request->status);
            }

            $perPage = min(max((int) $request->input('per_page', 10), 5), 100);
            $orders = $query->latest()->paginate($perPage);

            return response()->json($orders);
        } catch (\Exception $e) {
            Log::error('Error fetching orders: ' . $e->getMessage());
            return response()->json([
                'message' => 'Error fetching orders',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // Check authentication first
        if (!Auth::check()) {
            Log::warning('Unauthorized order creation attempt');
            return response()->json([
                'message' => 'Unauthorized. Please log in.',
                'errors' => []
            ], 401);
        }

        try {
            // Validate incoming data
            $validated = $request->validate([
                'customer_id' => 'required|exists:customers,id',
                'order_date' => 'required|date',
                'status' => 'required|string|in:pending,completed,cancelled',
                'items' => 'required|array|min:1',
                'items.*.product_id' => 'required|integer|exists:products,id',
                'items.*.quantity' => 'required|integer|min:1',
                'items.*.unit_price' => 'required|numeric|min:0',
                'tax_amount' => 'nullable|numeric|min:0',
                'discount_amount' => 'nullable|numeric|min:0',
                'notes' => 'nullable|string|max:1000',
                'payment_method' => 'nullable|string',
                'payment_status' => 'required|string|in:paid,unpaid,partial',
            ]);

            // Additional validation checks
            $errors = [];

            // Customer validation
            if (empty($validated['customer_id'])) {
                $errors['customer_id'] = 'Customer selection is required';
            }

            // Items validation
            if (empty($validated['items']) || count($validated['items']) === 0) {
                $errors['items'] = 'At least one order item is required';
            }

            // Validate each item and check stock
            foreach ($validated['items'] as $idx => $item) {
                if (empty($item['product_id'])) {
                    $errors["items.{$idx}.product_id"] = "Product is required for item " . ($idx + 1);
                    continue;
                }

                if ($item['quantity'] <= 0) {
                    $errors["items.{$idx}.quantity"] = "Quantity must be greater than 0 for item " . ($idx + 1);
                    continue;
                }

                // Check if product exists
                $product = Product::find($item['product_id']);
                if (!$product) {
                    $errors["items.{$idx}.product_id"] = "Product not found for item " . ($idx + 1);
                    continue;
                }

                // Check stock in ANY warehouse before creating order
                $stock = Stock::where('product_id', $item['product_id'])
                    ->where('quantity', '>', 0)
                    ->first();

                if (!$stock) {
                    Log::warning("Stock not available for product: {$product->id} ({$product->name})");
                    $errors["items.{$idx}.stock"] = "Product '{$product->name}' is out of stock in all warehouses";
                }
            }

            // Return validation errors if any
            if (!empty($errors)) {
                Log::info('Order validation failed', ['errors' => $errors]);
                return response()->json([
                    'message' => 'Validation failed',
                    'errors' => $errors
                ], 422);
            }

            // Use database transaction for data consistency
            $order = DB::transaction(function () use ($validated, $request) {
                // Calculate total amount
                $itemsTotal = 0;
                foreach ($validated['items'] as $item) {
                    $itemsTotal += $item['quantity'] * $item['unit_price'];
                }
                
                $tax = $validated['tax_amount'] ?? 0;
                $discount = $validated['discount_amount'] ?? 0;
                $totalAmount = $itemsTotal + $tax - $discount;

                // Create the order
                $order = Order::create([
                    'customer_id' => $validated['customer_id'],
                    'user_id' => Auth::id(),
                    'order_date' => $validated['order_date'],
                    'status' => $validated['status'],
                    'total_amount' => $totalAmount,
                    'tax_amount' => $tax,
                    'discount_amount' => $discount,
                    'notes' => $validated['notes'] ?? null,
                    'payment_method' => $validated['payment_method'] ?? null,
                    'payment_status' => $validated['payment_status'],
                ]);

                // Create order items
                foreach ($validated['items'] as $item) {
                    $order->items()->create([
                        'product_id' => $item['product_id'],
                        'quantity' => $item['quantity'],
                        'unit_price' => $item['unit_price'],
                        'subtotal' => $item['quantity'] * $item['unit_price'],
                    ]);

                    // Update stock (reduce from warehouse)
                    $this->updateStock($item['product_id'], $item['quantity']);
                }

                Log::info('Order created successfully', [
                    'order_id' => $order->id,
                    'customer_id' => $order->customer_id,
                    'user_id' => $order->user_id,
                    'total_amount' => $totalAmount,
                    'items_count' => count($validated['items'])
                ]);

                return $order;
            });

            // Return success response
            return response()->json([
                'message' => 'Order created successfully',
                'data' => $order->load(['customer', 'user', 'items.product']),
                'errors' => []
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::warning('Validation error during order creation', [
                'errors' => $e->errors()
            ]);
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Error creating order: ' . $e->getMessage(), [
                'exception' => $e,
                'user_id' => Auth::id(),
                'request_data' => $request->all()
            ]);
            
            return response()->json([
                'message' => 'Failed to create order',
                'error' => 'An unexpected error occurred during order creation. Please try again.',
                'debug' => config('app.debug') ? $e->getMessage() : null,
                'errors' => []
            ], 500);
        }
    }

    /**
     * Update stock quantity when order is created.
     * Reduces stock from the warehouse with available quantity.
     */
    private function updateStock($productId, $quantity)
    {
        try {
            // Get the first warehouse with available stock
            $stock = Stock::where('product_id', $productId)
                ->where('quantity', '>', 0)
                ->first();

            if (!$stock) {
                Log::error('Stock not found for product when updating', [
                    'product_id' => $productId,
                    'quantity' => $quantity
                ]);
                throw new \Exception("Stock not available for product {$productId}");
            }

            // Check if we have enough stock
            if ($stock->quantity < $quantity) {
                Log::warning('Insufficient stock for product', [
                    'product_id' => $productId,
                    'available' => $stock->quantity,
                    'requested' => $quantity
                ]);
                throw new \Exception("Insufficient stock for product {$productId}. Available: {$stock->quantity}, Requested: {$quantity}");
            }

            // Update stock quantity
            $stock->update([
                'quantity' => $stock->quantity - $quantity
            ]);

            Log::info('Stock updated successfully', [
                'product_id' => $productId,
                'quantity_reduced' => $quantity,
                'remaining' => $stock->quantity - $quantity
            ]);

        } catch (\Exception $e) {
            Log::error('Error updating stock: ' . $e->getMessage(), [
                'product_id' => $productId,
                'quantity' => $quantity,
                'exception' => $e
            ]);
            throw $e;
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Order $order)
    {
        try {
            return response()->json(
                $order->load(['customer', 'user', 'items.product'])
            );
        } catch (\Exception $e) {
            Log::error('Error fetching order: ' . $e->getMessage());
            return response()->json([
                'message' => 'Error fetching order'
            ], 500);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Order $order)
    {
        try {
            $validated = $request->validate([
                'status' => 'required|string|in:pending,completed,cancelled',
                'payment_status' => 'required|string|in:paid,unpaid,partial',
                'notes' => 'nullable|string'
            ]);

            $order->update($validated);

            Log::info('Order updated successfully', [
                'order_id' => $order->id,
                'updated_by' => Auth::id()
            ]);

            return response()->json([
                'message' => 'Order updated successfully',
                'data' => $order->load(['customer', 'user', 'items.product'])
            ]);
        } catch (\Exception $e) {
            Log::error('Error updating order: ' . $e->getMessage());
            return response()->json([
                'message' => 'Error updating order'
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Order $order)
    {
        try {
            // Only allow deletion of pending orders
            if ($order->status !== 'pending') {
                return response()->json([
                    'message' => 'Only pending orders can be deleted'
                ], 400);
            }

            // Restore stock when order is deleted
            foreach ($order->items as $item) {
                $stock = Stock::where('product_id', $item->product_id)->first();
                if ($stock) {
                    $stock->update([
                        'quantity' => $stock->quantity + $item->quantity
                    ]);
                }
            }

            $order->delete();

            Log::info('Order deleted successfully', [
                'order_id' => $order->id,
                'deleted_by' => Auth::id()
            ]);

            return response()->json([
                'message' => 'Order deleted successfully'
            ]);
        } catch (\Exception $e) {
            Log::error('Error deleting order: ' . $e->getMessage());
            return response()->json([
                'message' => 'Error deleting order'
            ], 500);
        }
    }
}
