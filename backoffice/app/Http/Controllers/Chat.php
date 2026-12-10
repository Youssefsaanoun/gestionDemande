<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\User as ModelsUser;
use App\Services\ChatBot;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class Chat extends Controller
{
    public function myMessages()
    {
        $user = Auth::guard('api')->user();

        Message::where('user_id', $user->id)
            ->whereIn('sender', ['admin', 'bot'])
            ->update(['lu' => true]);

        return response()->json(Message::where('user_id', $user->id)->orderBy('id')->get(), 200);
    }

    public function send(Request $request)
    {
        $data = $request->validate([
            'message' => 'required|string|max:1000'
        ]);

        $user = Auth::guard('api')->user();

        Message::create([
            'user_id' => $user->id,
            'sender' => 'user',
            'message' => $data['message'],
        ]);

        $reply = ChatBot::answer($user, $data['message']);

        $adminActive = Message::where('user_id', $user->id)
            ->where('sender', 'admin')
            ->where('created_at', '>=', now()->subMinutes(30))
            ->exists();

        if (!$reply && !$adminActive) {
            $reply = "Je n'ai pas compris, {$user->prenom}. Votre message a été transmis à un administrateur. Tapez \"aide\" pour voir le menu.";
        }

        if ($reply) {
            Message::create([
                'user_id' => $user->id,
                'sender' => 'bot',
                'message' => $reply,
                'lu' => true,
            ]);
        }

        return response()->json(Message::where('user_id', $user->id)->orderBy('id')->get(), 201);
    }

    public function unread()
    {
        $user = Auth::guard('api')->user();

        if ($user->role == 'admin') {
            $count = Message::where('sender', 'user')->where('lu', false)->count();
        } else {
            $count = Message::where('user_id', $user->id)->where('sender', 'admin')->where('lu', false)->count();
        }

        return response()->json(['count' => $count], 200);
    }

    public function conversations()
    {
        $users = ModelsUser::whereHas('messages')
            ->withCount(['messages as unread' => function ($q) {
                $q->where('sender', 'user')->where('lu', false);
            }])
            ->get()
            ->map(function ($u) {
                $last = $u->messages()->latest('id')->first();
                $u->last_message = $last?->message;
                $u->last_date = $last?->created_at;
                return $u;
            })
            ->sortByDesc('last_date')
            ->values();

        return response()->json($users, 200);
    }

    public function conversation(string $userId)
    {
        Message::where('user_id', $userId)
            ->where('sender', 'user')
            ->update(['lu' => true]);

        return response()->json(Message::where('user_id', $userId)->orderBy('id')->get(), 200);
    }

    public function reply(Request $request, string $userId)
    {
        $data = $request->validate([
            'message' => 'required|string|max:1000'
        ]);

        if (!ModelsUser::find($userId)) {
            return response()->json(['message' => "User n'existe pas"], 404);
        }

        Message::create([
            'user_id' => $userId,
            'sender' => 'admin',
            'message' => $data['message'],
        ]);

        return response()->json(Message::where('user_id', $userId)->orderBy('id')->get(), 201);
    }
}
