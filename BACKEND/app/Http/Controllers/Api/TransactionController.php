<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\Wallet;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 25);

        $query = Transaction::whereHas('wallet', function ($q) use ($request) {
            $q->where('user_id', $request->user()->id);
        })->with(['wallet', 'category']);

        if ($request->filled('month')) {
            $query->whereMonth('date', $request->month);
        }

        if ($request->filled('year')) {
            $query->whereYear('date', $request->year);
        }

        $transactions = $query->orderBy('date', 'desc')->paginate($perPage);

        return response()->json($transactions, 200);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'wallet_id' => [
                'required',
                Rule::exists('wallets', 'id')->where(function ($query) use ($request) {
                    $query->where('user_id', $request->user()->id)->whereNull('deleted_at');
                }),
            ],
            'category_id' => 'required|exists:categories,id',
            'amount' => 'required|integer|min:1',
            'date' => 'required|date_format:Y-m-d',
            'note' => 'nullable|string',
        ], [
            'wallet_id.required' => 'The wallet id field is required.',
            'wallet_id.exists' => 'The selected wallet id is invalid.',
            'category_id.required' => 'The category id field is required.',
            'category_id.exists' => 'The selected category id is invalid.',
            'amount.required' => 'The amount field is required.',
            'amount.integer' => 'The amount field must be an integer.',
            'amount.min' => 'The amount field must be at least 1.',
            'date.required' => 'The date field is required.',
            'date.date_format' => 'The date field must match the format Y-m-d.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Invalid field',
                'errors' => $validator->errors()
            ], 422);
        }

        $transaction = Transaction::create([
            'wallet_id' => $request->wallet_id,
            'category_id' => $request->category_id,
            'amount' => $request->amount,
            'date' => $request->date,
            'note' => $request->note,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Transaction added successful',
            'data' => [
                'category_id' => (int) $transaction->category_id,
                'wallet_id' => (int) $transaction->wallet_id,
                'amount' => (int) $transaction->amount,
                'note' => $transaction->note,
                'date' => $transaction->date,
                'updated_at' => $transaction->updated_at,
                'created_at' => $transaction->created_at,
                'id' => $transaction->id,
            ]
        ], 201);
    }

    public function destroy(Request $request, $transactionId)
    {
        $transaction = Transaction::find($transactionId);

        if (!$transaction) {
            return response()->json([
                'status' => 'error',
                'message' => 'Not found'
            ], 404);
        }

        // Check wallet ownership
        $wallet = Wallet::withTrashed()->find($transaction->wallet_id);
        if (!$wallet || $wallet->user_id !== $request->user()->id) {
            return response()->json([
                'status' => 'error',
                'message' => 'Forbidden access'
            ], 403);
        }

        $transaction->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Transaction deleted successful'
        ], 200);
    }
}
