<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Currency extends Model
{
    protected $fillable = ['name', 'symbol', 'code'];

    public function wallets()
    {
        return $this->hasMany(Wallet::class, 'currency_code', 'code');
    }
}
