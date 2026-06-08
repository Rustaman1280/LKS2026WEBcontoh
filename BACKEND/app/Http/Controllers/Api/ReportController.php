<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function expenseSummary(Request $request)
    {
        return $this->getSummaryByCategory($request, 'EXPENSE');
    }

    public function incomeSummary(Request $request)
    {
        return $this->getSummaryByCategory($request, 'INCOME');
    }

    private function getSummaryByCategory(Request $request, string $type)
    {
        $userId = $request->user()->id;

        $query = Transaction::whereHas('wallet', function ($q) use ($userId) {
            $q->where('user_id', $userId);
        })->whereHas('category', function ($q) use ($type) {
            $q->where('type', $type);
        });

        if ($request->filled('month')) {
            $query->whereMonth('date', $request->month);
        }

        if ($request->filled('year')) {
            $query->whereYear('date', $request->year);
        }

        $results = $query->select('category_id')
            ->selectRaw('SUM(amount) as total_amount')
            ->groupBy('category_id')
            ->with('category')
            ->get();

        $summary = $results->map(function ($row) {
            return [
                'category' => $row->category,
                'amount' => (int) $row->total_amount,
            ];
        });

        $messageType = strtolower($type);

        return response()->json([
            'status' => 'success',
            'message' => "Get summary by {$messageType} category successful",
            'data' => [
                'summary' => $summary
            ]
        ], 200);
    }
}
