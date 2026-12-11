<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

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

    public function store(Request $request)
    {
        // user_id null = envoyer à tous les étudiants
        $data = $request->validate([
            'message' => 'required|string|max:1000',
            'user_id' => ['present', 'nullable', Rule::exists('users', 'id')->where('role', 'etudiant')],
        ]);

        $userIds = $data['user_id']
            ? [$data['user_id']]
            : User::where('role', 'etudiant')->pluck('id')->all();

        if (empty($userIds)) {
            return response()->json(['message' => 'Aucun étudiant à notifier'], 422);
        }

        foreach ($userIds as $userId) {
            Notification::create([
                'message' => $data['message'],
                'lu' => false,
                'user_id' => $userId,
            ]);
        }

        return response()->json(['message' => 'Notification envoyée'], 201);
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
