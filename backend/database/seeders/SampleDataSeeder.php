<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Product;
use App\Models\Category;
use App\Models\Supplier;
use Illuminate\Support\Str;

class SampleDataSeeder extends Seeder
{
    public function run(): void
    {
        $palette = [
            ['#4f46e5', '#eef2ff'],
            ['#0ea5e9', '#e0f2fe'],
            ['#f59e0b', '#fff7ed'],
            ['#10b981', '#ecfdf5'],
            ['#8b5cf6', '#f5f3ff'],
            ['#ef4444', '#fef2f2'],
        ];

        $makePlaceholder = function (string $name) use ($palette) {
            $hash = abs(crc32($name));
            $pair = $palette[$hash % count($palette)];
            $initials = collect(explode(' ', preg_replace('/\s+/', ' ', trim($name))))
                ->filter()
                ->map(fn ($part) => mb_substr($part, 0, 1))
                ->take(2)
                ->implode('');
            $svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">'
                . '<rect width="800" height="600" fill="' . $pair[0] . '"/>'
                . '<rect y="360" width="800" height="240" fill="' . $pair[1] . '" opacity="0.9"/>'
                . '<text x="50%" y="52%" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="180" font-weight="700" fill="#0f172a">'
                . htmlspecialchars($initials ?: 'IM', ENT_QUOTES, 'UTF-8')
                . '</text>'
                . '<text x="50%" y="68%" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="48" font-weight="600" fill="#334155">'
                . htmlspecialchars($name, ENT_QUOTES, 'UTF-8')
                . '</text>'
                . '</svg>';
            return 'data:image/svg+xml;base64,' . base64_encode($svg);
        };

        // 1. Create Real Categories
        $categoriesData = [
            ['name' => 'Smartphones', 'slug' => 'smartphones', 'description' => 'Latest mobile phones and accessories'],
            ['name' => 'Laptops', 'slug' => 'laptops', 'description' => 'High-performance computers for work and gaming'],
            ['name' => 'Wearables', 'slug' => 'wearables', 'description' => 'Smartwatches and fitness trackers'],
            ['name' => 'Audio', 'slug' => 'audio', 'description' => 'Headphones, speakers, and sound systems'],
            ['name' => 'Cameras', 'slug' => 'cameras', 'description' => 'Professional and consumer cameras'],
        ];

        foreach ($categoriesData as $cat) {
            Category::updateOrCreate(['slug' => $cat['slug']], $cat);
        }
        $categories = Category::whereIn('slug', array_column($categoriesData, 'slug'))->get()->keyBy('slug');

        // 2. Create Real Suppliers
        $suppliersData = [
            ['name' => 'TechDistri Corp', 'email' => 'sales@techdistri.com', 'phone' => '+1-555-0101', 'address' => 'Silicon Valley, CA'],
            ['name' => 'Global Electronics Ltd', 'email' => 'info@globalelec.com', 'phone' => '+1-555-0102', 'address' => 'Hong Kong, CN'],
            ['name' => 'Premium Gear Co', 'email' => 'contact@premiumgear.com', 'phone' => '+1-555-0103', 'address' => 'Berlin, DE'],
        ];

        foreach ($suppliersData as $sup) {
            Supplier::updateOrCreate(['email' => $sup['email']], $sup);
        }
        $suppliers = Supplier::whereIn('email', array_column($suppliersData, 'email'))->get();

        // 3. Real Product Data (20 Items) with specific Unsplash IDs for realistic electronics
        $products = [
            // Smartphones
            ['name' => 'iPhone 15 Pro', 'price' => 999.00, 'cat' => 'smartphones', 'sku' => 'IPH15P-128', 'img' => 'photo-1695048133142-1a20484d256e'],
            ['name' => 'Samsung Galaxy S24 Ultra', 'price' => 1299.00, 'cat' => 'smartphones', 'sku' => 'SAMS24U-256', 'img' => 'photo-1678911820864-e2c567c655d7'],
            ['name' => 'Google Pixel 8 Pro', 'price' => 899.00, 'cat' => 'smartphones', 'sku' => 'PIX8P-128', 'img' => 'photo-1598327105666-5b89351aff97'],
            ['name' => 'OnePlus 12', 'price' => 799.00, 'cat' => 'smartphones', 'sku' => 'OP12-256', 'img' => 'photo-1610945265064-0e34e5519bbf'],
            
            // Laptops
            ['name' => 'MacBook Air M3', 'price' => 1099.00, 'cat' => 'laptops', 'sku' => 'MBA-M3-8', 'img' => 'photo-1517336714460-4c50d110a303'],
            ['name' => 'Dell XPS 13', 'price' => 1199.00, 'cat' => 'laptops', 'sku' => 'DELLXPS13-9340', 'img' => 'photo-1593642632823-8f785ba67e45'],
            ['name' => 'ASUS ROG Zephyrus G14', 'price' => 1599.00, 'cat' => 'laptops', 'sku' => 'ROG-G14-2024', 'img' => 'photo-1603302576837-37561b2e2302'],
            ['name' => 'Lenovo ThinkPad X1 Carbon', 'price' => 1499.00, 'cat' => 'laptops', 'sku' => 'TP-X1C-G12', 'img' => 'photo-1588872657578-7efd1f1555ed'],
            
            // Wearables
            ['name' => 'Apple Watch Series 9', 'price' => 399.00, 'cat' => 'wearables', 'sku' => 'AW-S9-45', 'img' => 'photo-1434493907317-a46b53b81846'],
            ['name' => 'Samsung Galaxy Watch 6', 'price' => 299.00, 'cat' => 'wearables', 'sku' => 'SGW-6-44', 'img' => 'photo-1523275335684-37898b6baf30'],
            ['name' => 'Garmin Fenix 7 Pro', 'price' => 799.00, 'cat' => 'wearables', 'sku' => 'GAR-F7P', 'img' => 'photo-1579586337278-3befd40fd17a'],
            ['name' => 'Fitbit Charge 6', 'price' => 159.00, 'cat' => 'wearables', 'sku' => 'FIT-CH6', 'img' => 'photo-1575311373937-040b8e1fd5b6'],
            
            // Audio
            ['name' => 'Sony WH-1000XM5', 'price' => 349.00, 'cat' => 'audio', 'sku' => 'SONY-XM5', 'img' => 'photo-1505740420928-5e560c06d30e'],
            ['name' => 'AirPods Pro (2nd Gen)', 'price' => 249.00, 'cat' => 'audio', 'sku' => 'APP-G2', 'img' => 'photo-1588423771073-b8903fbb85b5'],
            ['name' => 'Bose QuietComfort Ultra', 'price' => 429.00, 'cat' => 'audio', 'sku' => 'BOSE-QCU', 'img' => 'photo-1546435770-a3e426bf472b'],
            ['name' => 'Sennheiser Momentum 4', 'price' => 379.00, 'cat' => 'audio', 'sku' => 'SENN-M4', 'img' => 'photo-1590658268037-6bf12165a8df'],
            
            // Cameras
            ['name' => 'Sony A7 IV', 'price' => 2499.00, 'cat' => 'cameras', 'sku' => 'SONY-A7M4', 'img' => 'photo-1516035069371-29a1b244cc32'],
            ['name' => 'Canon EOS R6 Mark II', 'price' => 2299.00, 'cat' => 'cameras', 'sku' => 'CAN-R6M2', 'img' => 'photo-1510127034890-ba27508e9f1c'],
            ['name' => 'Fujifilm X-T5', 'price' => 1699.00, 'cat' => 'cameras', 'sku' => 'FUJI-XT5', 'img' => 'photo-1502920917128-1aa500764cbd'],
            ['name' => 'DJI Osmo Action 4', 'price' => 299.00, 'cat' => 'cameras', 'sku' => 'DJI-OA4', 'img' => 'photo-1552168324-d612d77725e3'],
        ];

        foreach ($products as $pData) {
            $imageUrl = $makePlaceholder($pData['name']);
            
            $product = Product::updateOrCreate(
                ['sku' => $pData['sku']],
                [
                    'name' => $pData['name'],
                    'type' => 'solid',
                    'price' => $pData['price'],
                    'cost_price' => $pData['price'] * 0.8,
                    'description' => "Professional grade {$pData['name']} with cutting-edge technology and premium build quality.",
                    'supplier_id' => $suppliers->random()->id,
                    'min_stock_level' => rand(2, 10),
                    'is_active' => true,
                    'image_url' => $imageUrl,
                ]
            );

            // Create/Update entry in product_images table
            $product->images()->updateOrCreate(
                ['image_path' => 'placeholder/' . Str::slug($pData['name']) . '.jpg'],
                [
                    'image_url' => $imageUrl,
                    'image_name' => Str::slug($pData['name']) . '.jpg',
                    'is_primary' => true,
                ]
            );

            // Attach Category
            if (isset($categories[$pData['cat']])) {
                $product->categories()->sync([$categories[$pData['cat']]->id]);
            }

            // Add variants for smartphones
            if ($pData['cat'] === 'smartphones') {
                $product->variants()->updateOrCreate(
                    ['sku' => $product->sku . "-BLK"],
                    [
                        'name' => 'Black Edition',
                        'color' => 'Black',
                        'price' => $product->price,
                        'stock_quantity' => rand(10, 30),
                        'image_url' => $imageUrl,
                    ]
                );
                $product->variants()->updateOrCreate(
                    ['sku' => $product->sku . "-SIL"],
                    [
                        'name' => 'Silver Edition',
                        'color' => 'Silver',
                        'price' => $product->price,
                        'stock_quantity' => rand(5, 20),
                        'image_url' => $imageUrl,
                    ]
                );
            }
        }
    }
}
