<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    private const PRODUCT_IMAGE_MIMES = 'jpeg,png,jpg,gif,webp,svg';

    private function syncProductPrimaryImage(Product $product): void
    {
        $images = $product->images()->orderByDesc('is_primary')->orderBy('id')->get();

        if ($images->isEmpty()) {
            $product->update(['image_url' => null]);
            return;
        }

        $primaryImage = $images->firstWhere('is_primary', true) ?? $images->first();

        $product->images()->where('id', '!=', $primaryImage->id)->update(['is_primary' => false]);
        if (!$primaryImage->is_primary) {
            $primaryImage->update(['is_primary' => true]);
        }

        $product->update(['image_url' => $primaryImage->image_url]);
    }

    public function index(Request $request)
    {
        $perPage = min(max((int) $request->input('per_page', 15), 5), 100);

        $query = Product::with(['categories', 'supplier', 'variants.stocks', 'images', 'stocks']);

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category_id')) {
            $query->whereHas('categories', function ($q) use ($request) {
                $q->where('categories.id', $request->category_id);
            });
        }

        return $query->latest()->paginate($perPage);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'sku' => 'required|string|unique:products,sku',
            'type' => 'required|string',
            'price' => 'required|numeric',
            'cost_price' => 'nullable|numeric',
            'categories' => 'required|array',
            'categories.*' => 'exists:categories,id',
            'supplier_id' => 'nullable|exists:suppliers,id',
            'min_stock_level' => 'integer',
            'description' => 'nullable|string',
            'variants' => 'nullable|array',
            'variants.*.sku' => 'required|string|distinct|unique:product_variants,sku',
            'variants.*.name' => 'nullable|string',
            'variants.*.color' => 'nullable|string',
            'variants.*.price' => 'required|numeric',
            'variants.*.discount_price' => 'nullable|numeric',
            'variants.*.stock_quantity' => 'integer',
            'variants.*.attributes' => 'nullable|array',
            'variants.*.image' => 'nullable|image|mimes:' . self::PRODUCT_IMAGE_MIMES . '|max:2048',
            'images' => 'nullable|array',
            'images.*' => 'image|mimes:' . self::PRODUCT_IMAGE_MIMES . '|max:2048',
            'deleted_image_ids' => 'nullable|array',
            'deleted_image_ids.*' => 'integer|exists:product_images,id'
        ]);

        try {
            DB::beginTransaction();

            $product = Product::create([
                'name' => $request->name,
                'sku' => $request->sku,
                'type' => $request->type,
                'price' => $request->price,
                'cost_price' => $request->cost_price,
                'supplier_id' => $request->supplier_id,
                // category_id removed
                'min_stock_level' => $request->min_stock_level ?? 0,
                'description' => $request->description,
            ]);

            // Attach Categories
            $product->categories()->attach($request->categories);

            // Handle Variants & Initial Stock
            if (!empty($request->variants)) {
                foreach ($request->variants as $index => $variantData) {
                    if (isset($variantData['image']) && $request->hasFile("variants.{$index}.image")) {
                        $path = $request->file("variants.{$index}.image")->store('variants', 'public');
                        $variantData['image_url'] = Storage::url($path);
                        unset($variantData['image']);
                    }

                    $variant = $product->variants()->create($variantData);

                    // Add initial stock if warehouse and quantity are provided
                    if ($request->initial_stock_warehouse_id && !empty($variantData['stock_quantity'])) {
                        $variant->stocks()->create([
                            'product_id' => $product->id,
                            'warehouse_id' => $request->initial_stock_warehouse_id,
                            'quantity' => $variantData['stock_quantity'],
                        ]);

                        // Create a stock movement record
                        StockMovement::create([
                            'product_id' => $product->id,
                            'product_variant_id' => $variant->id,
                            'warehouse_id' => $request->initial_stock_warehouse_id,
                            'user_id' => $request->user()->id,
                            'quantity' => $variantData['stock_quantity'],
                            'type' => 'in',
                            'reason' => 'Initial stock',
                        ]);
                    }
                }
            }

            // Handle Images
            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $index => $image) {
                    $path = $image->store('products', 'public');
                    $imageUrl = Storage::url($path);
                    
                    $product->images()->create([
                        'image_path' => $path,
                        'image_url' => $imageUrl,
                        'image_name' => basename($path),
                        'is_primary' => $index === 0, // First image is primary
                    ]);

                    // If it's the first image, also update the main product image_url
                    if ($index === 0) {
                        $product->update(['image_url' => $imageUrl]);
                    }
                }
            }

            DB::commit();
            return response()->json($product->load(['categories', 'variants', 'images']), 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Error creating product: ' . $e->getMessage()], 500);
        }
    }

    public function show(Product $product)
    {
        return $product->load(['categories', 'supplier', 'stocks', 'variants.stocks', 'images']);
    }

    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'name' => 'string|max:255',
            'sku' => 'string|unique:products,sku,' . $product->id,
            'type' => 'string',
            'price' => 'numeric',
            'cost_price' => 'nullable|numeric',
            'categories' => 'array',
            'categories.*' => 'exists:categories,id',
            'supplier_id' => 'nullable|exists:suppliers,id',
            'min_stock_level' => 'integer',
            'description' => 'nullable|string',
            'variants' => 'nullable|array',
            'variants.*.id' => 'nullable|exists:product_variants,id',
            'variants.*.sku' => 'required|string|distinct',
            'variants.*.name' => 'nullable|string',
            'variants.*.color' => 'nullable|string',
            'variants.*.price' => 'required|numeric',
            'variants.*.discount_price' => 'nullable|numeric',
            'variants.*.stock_quantity' => 'integer',
            'variants.*.image' => 'nullable|image|mimes:' . self::PRODUCT_IMAGE_MIMES . '|max:2048',
            'images' => 'nullable|array',
            'images.*' => 'image|mimes:' . self::PRODUCT_IMAGE_MIMES . '|max:2048',
            'deleted_image_ids' => 'nullable|array',
            'deleted_image_ids.*' => 'integer|exists:product_images,id'
        ]);

        try {
            DB::beginTransaction();

            $product->update($request->only([
                'name',
                'sku',
                'type',
                'price',
                'discount_price',
                'cost_price',
                'supplier_id',
                'min_stock_level',
                'description'
            ]));

            if ($request->has('categories')) {
                $product->categories()->sync($request->categories);
            }

            if ($request->filled('deleted_image_ids')) {
                $imagesToDelete = $product->images()
                    ->whereIn('id', $request->deleted_image_ids)
                    ->get();

                foreach ($imagesToDelete as $image) {
                    if ($image->image_path) {
                        Storage::disk('public')->delete($image->image_path);
                    }
                    $image->delete();
                }
            }

            // Handle Variants
            if ($request->has('variants')) {
                $variantIds = [];
                foreach ($request->variants as $index => $variantData) {
                    // Handle variant specific image upload
                    if (isset($variantData['image']) && $request->hasFile("variants.{$index}.image")) {
                        $path = $request->file("variants.{$index}.image")->store('variants', 'public');
                        $variantData['image_url'] = Storage::url($path);
                        unset($variantData['image']);
                    }

                    if (isset($variantData['id'])) {
                        $variant = ProductVariant::findOrFail($variantData['id']);
                        $variant->update($variantData);
                        $variantIds[] = $variant->id;
                    } else {
                        $newVariant = $product->variants()->create($variantData);
                        $variantIds[] = $newVariant->id;
                    }
                }
                // Delete variants that were removed from the request
                $product->variants()->whereNotIn('id', $variantIds)->delete();
            }

            // Handle New Images
            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $index => $image) {
                    $path = $image->store('products', 'public');
                    $imageUrl = Storage::url($path);
                    $product->images()->create([
                        'image_path' => $path,
                        'image_url' => $imageUrl,
                        'image_name' => basename($path),
                        'is_primary' => $product->images()->count() === 0 && $index === 0,
                    ]);
                }
            }

            $this->syncProductPrimaryImage($product);

            DB::commit();
            return response()->json($product->load(['categories', 'variants', 'images']));
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Error updating product: ' . $e->getMessage()], 500);
        }
    }

    public function destroy(Product $product)
    {
        // Delete images from storage
        foreach ($product->images as $image) {
            Storage::disk('public')->delete($image->image_path);
        }

        $product->delete();

        return response()->json(null, 204);
    }
}
