<?php

namespace App\Http\Controllers;

use App\Events\DemandeCreated;
use App\Events\DemandeStatusChanged;
use App\Models\Demande as ModelsDemande;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class Demande extends Controller
{
    private function canAccess($demande)
    {
        $user = Auth::guard('api')->user();

        return $user->role == 'admin' || $demande->user_id == $user->id;
    }

    public function index()
    {
        $user = Auth::guard('api')->user();

        $query = ModelsDemande::with('user')->orderBy('id', 'desc');

        if ($user->role != 'admin') {
            $query->where('user_id', $user->id);
        }

        return response()->json($query->get(), 200);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom' => 'required|string|unique:demandes,nom',
            'description' => 'required|string',
            'priorite' => 'required|in:basse,normale,haute',
        ]);

        $data['user_id'] = Auth::guard('api')->id();
        $data['status'] = 'nouvelle';

        $demande = ModelsDemande::create($data);

        event(new DemandeCreated($demande));

        return response()->json($demande, 201);
    }

    public function show(string $id)
    {
        $demande = ModelsDemande::with('user')->find($id);

        if (!$demande || !$this->canAccess($demande)) {
            return response()->json(['message' => 'Demande non trouvée'], 404);
        }

        return response()->json($demande, 200);
    }

    public function update(Request $request, string $id)
    {
        $demande = ModelsDemande::find($id);

        if (!$demande || !$this->canAccess($demande)) {
            return response()->json(['message' => 'Demande non trouvée'], 404);
        }

        $data = $request->validate([
            'nom' => 'required|string|unique:demandes,nom,' . $demande->id,
            'description' => 'required|string',
            'priorite' => 'required|in:basse,normale,haute',
            'status' => 'nullable|in:nouvelle,en_cours,acceptee,refusee',
        ]);

        $oldStatus = $demande->status;

        if (Auth::guard('api')->user()->role != 'admin' || empty($data['status'])) {
            unset($data['status']);
        }

        $demande->update($data);

        if ($demande->status != $oldStatus) {
            event(new DemandeStatusChanged($demande));
        }

        return response()->json($demande, 200);
    }

    public function destroy(string $id)
    {
        $demande = ModelsDemande::find($id);

        if (!$demande || !$this->canAccess($demande)) {
            return response()->json(['message' => 'Demande non trouvée'], 404);
        }

        $demande->delete();

        return response()->json(['message' => 'Demande supprimée'], 200);
    }
}
