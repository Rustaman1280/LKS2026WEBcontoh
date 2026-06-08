<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    protected $fillable = ['wallet_id', 'category_id', 'amount', 'date', 'note'];

    public function wallet()
    {
        return $this->belongsTo(Wallet::class)->withTrashed(); // include soft-deleted wallets if needed
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }
}
