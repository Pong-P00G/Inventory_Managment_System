<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Customer;

class CustomerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $customers = [
            ['name' => 'John Doe', 'email' => 'john.doe@example.com', 'phone' => '+1-555-0201', 'address' => '123 Maple Ave, Springfield, IL', 'tax_id' => 'TX-8821'],
            ['name' => 'Jane Smith', 'email' => 'jane.smith@example.com', 'phone' => '+1-555-0202', 'address' => '456 Oak St, Riverside, CA', 'tax_id' => 'TX-9932'],
            ['name' => 'Michael Johnson', 'email' => 'm.johnson@corp.com', 'phone' => '+1-555-0203', 'address' => '789 Pine Rd, Austin, TX', 'tax_id' => 'TX-7743'],
            ['name' => 'Emily Davis', 'email' => 'emily.d@webmail.com', 'phone' => '+1-555-0204', 'address' => '321 Elm Blvd, Seattle, WA', 'tax_id' => 'TX-6654'],
            ['name' => 'Robert Wilson', 'email' => 'r.wilson@tech.org', 'phone' => '+1-555-0205', 'address' => '654 Birch Ln, Denver, CO', 'tax_id' => 'TX-5565'],
            ['name' => 'Sarah Brown', 'email' => 'sarah.b@service.net', 'phone' => '+1-555-0206', 'address' => '987 Cedar Way, Miami, FL', 'tax_id' => 'TX-4476'],
            ['name' => 'William Taylor', 'email' => 'will.t@design.com', 'phone' => '+1-555-0207', 'address' => '159 Willow Dr, Phoenix, AZ', 'tax_id' => 'TX-3387'],
            ['name' => 'Linda Miller', 'email' => 'linda.m@retail.co', 'phone' => '+1-555-0208', 'address' => '753 Aspen Ct, Portland, OR', 'tax_id' => 'TX-2298'],
            ['name' => 'David Anderson', 'email' => 'david.a@cloud.io', 'phone' => '+1-555-0209', 'address' => '852 Spruce Pl, Boston, MA', 'tax_id' => 'TX-1109'],
            ['name' => 'Jessica Thomas', 'email' => 'jess.t@media.com', 'phone' => '+1-555-0210', 'address' => '963 Walnut St, Atlanta, GA', 'tax_id' => 'TX-0010'],
            ['name' => 'Richard Jackson', 'email' => 'richard.j@legal.com', 'phone' => '+1-555-0211', 'address' => '147 Cherry Ln, Chicago, IL', 'tax_id' => 'TX-9911'],
            ['name' => 'Karen White', 'email' => 'karen.w@health.org', 'phone' => '+1-555-0212', 'address' => '258 Sycamore Rd, San Diego, CA', 'tax_id' => 'TX-8812'],
            ['name' => 'Thomas Harris', 'email' => 'thomas.h@finance.net', 'phone' => '+1-555-0213', 'address' => '369 Redwood Dr, Dallas, TX', 'tax_id' => 'TX-7713'],
            ['name' => 'Nancy Martin', 'email' => 'nancy.m@edu.com', 'phone' => '+1-555-0214', 'address' => '480 Poplar Ave, Minneapolis, MN', 'tax_id' => 'TX-6614'],
            ['name' => 'Christopher Thompson', 'email' => 'chris.t@logistics.com', 'phone' => '+1-555-0215', 'address' => '591 Hickory St, Detroit, MI', 'tax_id' => 'TX-5515'],
            ['name' => 'Margaret Garcia', 'email' => 'm.garcia@global.co', 'phone' => '+1-555-0216', 'address' => '702 Magnolia Blvd, San Francisco, CA', 'tax_id' => 'TX-4416'],
            ['name' => 'Daniel Martinez', 'email' => 'daniel.m@solutions.net', 'phone' => '+1-555-0217', 'address' => '813 Cypress Ln, Houston, TX', 'tax_id' => 'TX-3317'],
            ['name' => 'Alice Robinson', 'email' => 'alice.r@creative.org', 'phone' => '+1-555-0218', 'address' => '924 Dogwood Dr, Nashville, TN', 'tax_id' => 'TX-2218'],
            ['name' => 'Kevin Clark', 'email' => 'kevin.c@build.com', 'phone' => '+1-555-0219', 'address' => '135 Juniper Way, Charlotte, NC', 'tax_id' => 'TX-1119'],
            ['name' => 'Laura Rodriguez', 'email' => 'laura.r@vision.net', 'phone' => '+1-555-0220', 'address' => '246 Laurel Ct, Las Vegas, NV', 'tax_id' => 'TX-0020'],
        ];

        foreach ($customers as $customerData) {
            Customer::updateOrCreate(
                ['email' => $customerData['email']],
                $customerData
            );
        }
    }
}
