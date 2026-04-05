<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Warehouse;
use App\Models\Product;
use App\Models\Customer;
use App\Models\User;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Stock;
use Illuminate\Support\Carbon;

class WarehouseStockOrderSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create 5 Real Warehouses
        $warehousesData = [
            ['name' => 'Main Central Warehouse', 'location' => 'Chicago, IL', 'contact_info' => 'central@ims.com', 'is_active' => true],
            ['name' => 'East Coast Hub', 'location' => 'Newark, NJ', 'contact_info' => 'east@ims.com', 'is_active' => true],
            ['name' => 'West Coast Distribution', 'location' => 'Los Angeles, CA', 'contact_info' => 'west@ims.com', 'is_active' => true],
            ['name' => 'Southern Logistics Center', 'location' => 'Atlanta, GA', 'contact_info' => 'south@ims.com', 'is_active' => true],
            ['name' => 'Midwest Fulfillment', 'location' => 'Denver, CO', 'contact_info' => 'midwest@ims.com', 'is_active' => true],
        ];

        foreach ($warehousesData as $wh) {
            Warehouse::updateOrCreate(['name' => $wh['name']], $wh);
        }
        $warehouses = Warehouse::all();
        $products = Product::all();
        $customers = Customer::all();
        $user = User::first(); // Assuming at least one user exists

        if ($products->isEmpty() || $customers->isEmpty() || !$user) {
            return;
        }

        // 2. Generate 20 Stock Entries (Warehouse Stock Report)
        // Distribute products across warehouses with random quantities
        for ($i = 0; $i < 20; $i++) {
            $product = $products->random();
            $warehouse = $warehouses->random();
            
            Stock::updateOrCreate(
                [
                    'product_id' => $product->id,
                    'warehouse_id' => $warehouse->id,
                ],
                [
                    'quantity' => rand(50, 500),
                ]
            );
        }

        // 3. Generate 20 Real Orders
        $statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
        $paymentMethods = ['credit_card', 'bank_transfer', 'paypal', 'cash'];

        for ($i = 1; $i <= 20; $i++) {
            $customer = $customers->random();
            $orderDate = Carbon::now()->subDays(rand(1, 30));
            
            $order = Order::create([
                'customer_id' => $customer->id,
                'user_id' => $user->id,
                'order_date' => $orderDate,
                'status' => $statuses[array_rand($statuses)],
                'payment_method' => $paymentMethods[array_rand($paymentMethods)],
                'payment_status' => rand(0, 1) ? 'paid' : 'unpaid',
                'tax_amount' => 0,
                'discount_amount' => 0,
                'total_amount' => 0,
                'notes' => "Sample order #$i for testing purposes.",
            ]);

            // Add 1-3 random items to each order
            $totalAmount = 0;
            $itemsCount = rand(1, 3);
            $randomProducts = $products->random($itemsCount);

            foreach ($randomProducts as $product) {
                $qty = rand(1, 5);
                $unitPrice = $product->price;
                $subtotal = $qty * $unitPrice;
                
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'quantity' => $qty,
                    'unit_price' => $unitPrice,
                    'subtotal' => $subtotal,
                ]);
                
                $totalAmount += $subtotal;
            }

            // Apply tax (8%) and update order total
            $taxAmount = $totalAmount * 0.08;
            $order->update([
                'tax_amount' => $taxAmount,
                'total_amount' => $totalAmount + $taxAmount,
            ]);
        }
    }
}
