<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->file(public_path('index.html'));
});

Route::get('/{page}', function ($page) {
    $path = public_path("{$page}.html");
    abort_unless(file_exists($path), 404);
    return response()->file($path);
});