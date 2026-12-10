<?php

namespace App\Services;

use App\Models\Demande;
use App\Models\User;
use Illuminate\Support\Str;

class ChatBot
{
    public static function answer(User $user, string $text): ?string
    {
        $text = Str::lower(Str::ascii($text));

        if (Str::contains($text, ['bonjour', 'salut', 'hello', 'bonsoir', 'slt', 'cc'])) {
            return "Bonjour {$user->prenom} ! Je suis l'assistant. Tapez \"aide\" pour voir ce que je peux faire.";
        }

        if (Str::contains($text, ['aide', 'help', 'menu'])) {
            return "Je peux vous aider avec :\n- \"statut\" : l'état de vos demandes\n- \"creer\" : comment créer une demande\n- \"mot de passe\" : changer votre mot de passe\n- \"admin\" : parler à un administrateur";
        }

        if (Str::contains($text, ['statut', 'status', 'etat', 'mes demandes'])) {
            $demandes = Demande::where('user_id', $user->id)->latest()->get();

            if ($demandes->isEmpty()) {
                return "Vous n'avez aucune demande pour le moment, {$user->prenom}.";
            }

            $lines = $demandes->map(fn ($d) => "- {$d->nom} : {$d->status}")->implode("\n");

            return "Voici vos demandes :\n" . $lines;
        }

        if (Str::contains($text, ['creer', 'nouvelle demande', 'ajouter'])) {
            return "Pour créer une demande : allez dans le menu \"Demandes\", cliquez sur \"Nouvelle demande\", remplissez le nom, la description et la priorité, puis \"Enregistrer\".";
        }

        if (Str::contains($text, ['mot de passe', 'password', 'mdp'])) {
            return "Allez dans \"Profil\" puis cliquez sur \"Changer le mot de passe\".";
        }

        if (Str::contains($text, ['admin', 'humain', 'personne', 'conseiller'])) {
            return "D'accord {$user->prenom}, un administrateur va vous répondre ici dès que possible.";
        }

        if (Str::contains($text, ['merci', 'thanks'])) {
            return "Avec plaisir {$user->prenom} !";
        }

        return null;
    }
}
