<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Stock;
use App\Models\Order; // If we have orders
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats()
    {
        $totalProducts = Product::count();
        
        $lowStock = Stock::whereHas('product', function ($query) {
            $query->whereColumn('stocks.quantity', '<=', 'products.min_stock_level');
        })->count();

        // Calculate Inventory Value (Sum of cost_price * quantity)
        // Since stock is in 'stocks' table and price in 'products' table
        $inventoryValue = DB::table('stocks')
            ->join('products', 'stocks.product_id', '=', 'products.id')
            ->sum(DB::raw('stocks.quantity * products.cost_price'));

        // Trends (mock logic or based on created_at last 30 days)
        $newProductsThisMonth = Product::where('created_at', '>=', now()->subDays(30))->count();

        return response()->json([
            'total_products' => $totalProducts,
            'low_stock' => $lowStock,
            'inventory_value' => $inventoryValue,
            'new_products_month' => $newProductsThisMonth
        ]);
    }
}
