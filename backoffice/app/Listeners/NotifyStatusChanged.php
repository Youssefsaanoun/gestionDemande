<?php

namespace App\Listeners;

use App\Events\DemandeStatusChanged;
use App\Models\Notification;

class NotifyStatusChanged
{
    public function handle(DemandeStatusChanged $event): void
    {
        $demande = $event->demande;

        Notification::create([
            'message' => 'Votre demande "' . $demande->nom . '" est maintenant : ' . $demande->status,
            'lu' => false,
            'user_id' => $demande->user_id,
            'demande_id' => $demande->id
        ]);
    }
}
