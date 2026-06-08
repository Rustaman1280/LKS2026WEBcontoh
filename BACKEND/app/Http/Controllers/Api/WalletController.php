<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Wallet;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class WalletController extends Controller
{
    public function index(Request $request)
    {
        $wallets = Wallet::where('user_id', $request->user()->id)->get();

        return response()->json([
            'status' => 'success',
            'message' => 'Get all wallets successful',
            'data' => [
                'wallets' => $wallets
            ]
        ], 200);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required',
            'currency_code' => 'required|exists:currencies,code',
        ], [
            'name.required' => 'The name field is required.',
            'currency_code.required' => 'The currency code field is required.',
            'currency_code.exists' => 'The selected currency code is invalid.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Invalid field',
                'errors' => $validator->errors()
            ], 422);
        }

        $wallet = Wallet::create([
            'user_id' => $request->user()->id,
            'name' => $request->name,
            'currency_code' => $request->currency_code,
        ]);

        // Reload to ensure balance and standard fields are present
        $wallet = Wallet::find($wallet->id);

        return response()->json([
            'status' => 'success',
            'message' => 'Wallet added successful',
            'data' => [
                'name' => $wallet->name,
                'user_id' => $wallet->user_id,
                'updated_at' => $wallet->updated_at,
                'created_at' => $wallet->created_at,
                'id' => $wallet->id,
                'currency_code' => $wallet->currency_code,
            ]
        ], 201);
    }

    public function show(Request $request, $walletId)
    {
        $wallet = Wallet::find($walletId);

        if (!$wallet) {
            return response()->json([
                'status' => 'error',
                'message' => 'Not found'
            ], 404);
        }

        if ($wallet->user_id !== $request->user()->id) {
            return response()->json([
                'status' => 'error',
                'message' => 'Forbidden access'
            ], 403);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Get detail wallet successful',
            'data' => $wallet
        ], 200);
    }

    public function update(Request $request, $walletId)
    {
        $wallet = Wallet::find($walletId);

        if (!$wallet) {
            return response()->json([
                'status' => 'error',
                'message' => 'Not found'
            ], 404);
        }

        if ($wallet->user_id !== $request->user()->id) {
            return response()->json([
                'status' => 'error',
                'message' => 'Forbidden access'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required',
        ], [
            'name.required' => 'The name field is required.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Invalid field',
                'errors' => $validator->errors()
            ], 422);
        }

        $wallet->update([
            'name' => $request->name,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Wallet updated successful',
            'data' => $wallet
        ], 200);
    }

    public function destroy(Request $request, $walletId)
    {
        $wallet = Wallet::find($walletId);

        if (!$wallet) {
            return response()->json([
                'status' => 'error',
                'message' => 'Not found'
            ], 404);
        }

        if ($wallet->user_id !== $request->user()->id) {
            return response()->json([
                'status' => 'error',
                'message' => 'Forbidden access'
            ], 403);
        }

        $wallet->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Wallet deleted successful'
        ], 200);
    }
}
