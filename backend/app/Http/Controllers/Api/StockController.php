<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Stock;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StockController extends Controller
{
    public function index(Request $request)
    {
        $perPage = min(max((int) $request->input('per_page', 20), 5), 100);
        return Stock::with(['product', 'warehouse'])->paginate($perPage);
    }

    public function movements(Request $request)
    {
        $perPage = min(max((int) $request->input('per_page', 20), 5), 100);
        return StockMovement::with(['product', 'warehouse', 'user'])
            ->latest()
            ->paginate($perPage);
    }

    public function showMovement(StockMovement $movement)
    {
        return $movement->load(['product', 'warehouse', 'user']);
    }

    public function updateMovement(Request $request, StockMovement $movement)
    {
        $request->validate([
            'quantity' => 'required|integer',
            'reason' => 'required|string',
            'type' => 'required|in:in,out,adjustment',
        ]);

        return DB::transaction(function () use ($request, $movement) {
            // Find the corresponding stock record
            $stock = Stock::where('product_id', $movement->product_id)
                ->where('warehouse_id', $movement->warehouse_id)
                ->first();

            if ($stock) {
                // Revert the old movement quantity
                $stock->quantity -= $movement->quantity;
                
                // Apply the new movement quantity
                $stock->quantity += $request->quantity;
                $stock->save();
            }

            $movement->update([
                'quantity' => $request->quantity,
                'type' => $request->type,
                'reason' => $request->reason,
            ]);

            return response()->json($movement->load(['product', 'warehouse', 'user']));
        });
    }

    public function destroyMovement(StockMovement $movement)
    {
        return DB::transaction(function () use ($movement) {
            // Find the corresponding stock record
            $stock = Stock::where('product_id', $movement->product_id)
                ->where('warehouse_id', $movement->warehouse_id)
                ->first();

            if ($stock) {
                // Revert the movement quantity
                $stock->quantity -= $movement->quantity;
                $stock->save();
            }

            $movement->delete();

            return response()->json(['message' => 'Stock movement deleted successfully']);
        });
    }

    public function stats()
    {
        $totalItems = Stock::count();
        $lowStock = Stock::whereHas('product', function ($query) {
            $query->whereColumn('stocks.quantity', '<=', 'products.min_stock_level');
        })->count();
        $totalQuantity = Stock::sum('quantity');

        return response()->json([
            'total_items' => $totalItems,
            'low_stock' => $lowStock,
            'total_quantity' => $totalQuantity
        ]);
    }

    public function adjust(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'warehouse_id' => 'required|exists:warehouses,id',
            'quantity' => 'required|integer', // Can be negative for subtraction
            'reason' => 'required|string',
            'type' => 'required|in:in,out,adjustment',
        ]);

        return DB::transaction(function () use ($request) {
            $stock = Stock::firstOrCreate(
                [
                    'product_id' => $request->product_id,
                    'warehouse_id' => $request->warehouse_id
                ],
                ['quantity' => 0]
            );

            $stock->quantity += $request->quantity;
            $stock->save();

            StockMovement::create([
                'product_id' => $request->product_id,
                'warehouse_id' => $request->warehouse_id,
                'user_id' => $request->user()->id,
                'quantity' => $request->quantity,
                'type' => $request->type,
                'reason' => $request->reason,
            ]);

            return response()->json($stock);
        });
    }
}
