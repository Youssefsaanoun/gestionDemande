<?php

namespace App\Listeners;

use App\Events\DemandeCreated;
use App\Models\Notification;
use App\Models\User;

class CreateNotification
{
    public function handle(DemandeCreated $event): void
    {
        $demande = $event->demande;
        $admins = User::where('role', 'admin')->get();

        foreach ($admins as $admin) {
            Notification::create([
                'message' => 'Nouvelle demande : ' . $demande->nom,
                'lu' => false,
                'user_id' => $admin->id,
                'demande_id' => $demande->id
            ]);
        }
    }
}
