<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index()
    {
        return Category::all();
    }

    public function store(Request $request)
    {
        // Check if request is an array of categories (Bulk Create)
        if ($request->isMethod('post') && is_array($request->input('categories'))) {
            $validated = $request->validate([
                'categories' => 'required|array',
                'categories.*.name' => 'required|string|max:255|unique:categories,name',
                'categories.*.description' => 'nullable|string',
                'categories.*.discount' => 'nullable|numeric|min:0|max:100',
            ]);

            $createdCategories = [];
            foreach ($validated['categories'] as $catData) {
                $createdCategories[] = Category::create($catData);
            }

            return response()->json($createdCategories, 201);
        }

        // Single Create
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:categories',
            'description' => 'nullable|string',
            'discount' => 'nullable|numeric|min:0|max:100',
        ]);

        $category = Category::create($validated);

        return response()->json($category, 201);
    }

    public function show(Category $category)
    {
        return $category->load('products');
    }

    public function update(Request $request, Category $category)
    {
        $validated = $request->validate([
            'name' => 'string|max:255|unique:categories,name,' . $category->id,
            'description' => 'nullable|string',
            'discount' => 'nullable|numeric|min:0|max:100',
        ]);

        $category->update($validated);

        return response()->json($category);
    }

    public function destroy(Category $category)
    {
        $category->delete();

        return response()->json(null, 204);
    }
}
