<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Wallet extends Model
{
    use SoftDeletes;

    protected $fillable = ['user_id', 'name', 'currency_code'];

    protected $appends = ['balance'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function currency()
    {
        return $this->belongsTo(Currency::class, 'currency_code', 'code');
    }

    public function transactions()
    {
        return $this->hasMany(Transaction::class);
    }

    public function getBalanceAttribute(): int
    {
        $income = (int) $this->transactions()->whereHas('category', function ($query) {
            $query->where('type', 'INCOME');
        })->sum('amount');

        $expense = (int) $this->transactions()->whereHas('category', function ($query) {
            $query->where('type', 'EXPENSE');
        })->sum('amount');

        return $income - $expense;
    }
}
