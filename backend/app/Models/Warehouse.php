<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Warehouse extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'location',
        'contact_info',
        'is_active'
    ];

    public function stocks()
    {
        return $this->hasMany(Stock::class);
    }
}
