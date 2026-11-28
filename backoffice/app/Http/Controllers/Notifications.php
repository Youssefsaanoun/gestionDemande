<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class Notifications extends Controller
{
    private function findMine($id)
    {
        return Notification::where('id', $id)
            ->where('user_id', Auth::guard('api')->id())
            ->first();
    }

    public function index()
    {
        $notifications = Notification::with('demande')
            ->where('user_id', Auth::guard('api')->id())
            ->orderBy('id', 'desc')
            ->get();

        return response()->json($notifications, 200);
    }

    public function show(string $id)
    {
        $notification = $this->findMine($id);

        if (!$notification) {
            return response()->json(['message' => 'Notification non trouvée'], 404);
        }

        return response()->json($notification, 200);
    }

    public function update(Request $request, string $id)
    {
        $notification = $this->findMine($id);

        if (!$notification) {
            return response()->json(['message' => 'Notification non trouvée'], 404);
        }

        $data = $request->validate([
            'message' => 'required|string'
        ]);

        $notification->update($data);

        return response()->json($notification, 200);
    }

    public function destroy(string $id)
    {
        $notification = $this->findMine($id);

        if (!$notification) {
            return response()->json(['message' => 'Notification non trouvée'], 404);
        }

        $notification->delete();

        return response()->json(['message' => 'Notification supprimée'], 200);
    }

    public function readNotification(string $id)
    {
        $notification = $this->findMine($id);

        if (!$notification) {
            return response()->json(['message' => 'Notification non trouvée'], 404);
        }

        $notification->lu = true;
        $notification->save();

        return response()->json($notification, 200);
    }

    public function readAll()
    {
        Notification::where('user_id', Auth::guard('api')->id())->update(['lu' => true]);

        return response()->json(['message' => 'Toutes les notifications sont lues'], 200);
    }
}
