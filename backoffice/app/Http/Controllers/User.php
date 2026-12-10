<?php

namespace App\Http\Controllers;

use App\Models\User as ModelsUser;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class User extends Controller
{
    public function index()
    {
        return response()->json(ModelsUser::orderBy('id', 'desc')->get(), 200);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:6',
            'role' => 'required|in:admin,etudiant',
            'nom' => 'required|string',
            'prenom' => 'required|string',
            'age' => 'required|integer|min:1',
            'phone_number' => 'required|string',
        ]);

        $user = ModelsUser::create($data);

        return response()->json($user, 201);
    }

    public function show(string $id)
    {
        $user = ModelsUser::find($id);

        if (!$user) {
            return response()->json(['message' => "User n'existe pas"], 404);
        }

        return response()->json($user, 200);
    }

    public function update(Request $request, string $id)
    {
        $user = ModelsUser::find($id);

        if (!$user) {
            return response()->json(['message' => "User n'existe pas"], 404);
        }

        $data = $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'password' => 'nullable|min:6',
            'role' => 'required|in:admin,etudiant',
            'nom' => 'required|string',
            'prenom' => 'required|string',
            'age' => 'required|integer|min:1',
            'phone_number' => 'required|string',
        ]);

        if (empty($data['password'])) {
            unset($data['password']);
        }

        $user->update($data);

        return response()->json($user, 200);
    }

    public function destroy(string $id)
    {
        $user = ModelsUser::find($id);

        if (!$user) {
            return response()->json(['message' => "User n'existe pas"], 404);
        }

        if ($user->id == Auth::guard('api')->id()) {
            return response()->json(['message' => 'Vous ne pouvez pas supprimer votre compte'], 400);
        }

        $user->delete();

        return response()->json(['message' => 'User supprimé'], 200);
    }

    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:6',
            'nom' => 'required|string',
            'prenom' => 'required|string',
            'age' => 'required|integer|min:1',
            'phone_number' => 'required|string',
        ]);

        $data['role'] = 'etudiant';
        $user = ModelsUser::create($data);
        $token = Auth::guard('api')->login($user);

        return response()->json([
            'message' => 'Compte créé',
            'token' => $token,
            'user' => $user
        ], 201);
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required'
        ]);

        if (!$token = Auth::guard('api')->attempt($credentials)) {
            return response()->json(['message' => 'Email ou mot de passe invalide'], 401);
        }

        return response()->json([
            'message' => 'Login successful',
            'token' => $token,
            'user' => Auth::guard('api')->user()
        ], 200);
    }

    public function me()
    {
        return response()->json(Auth::guard('api')->user(), 200);
    }

    public function logout()
    {
        Auth::guard('api')->logout();

        return response()->json(['message' => 'Déconnecté'], 200);
    }

    public function forgetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'lastpassword' => 'required',
            'newpassword' => 'required|min:6'
        ]);

        $user = ModelsUser::where('email', $request->email)->first();

        if ($user && Hash::check($request->lastpassword, $user->password)) {
            $user->password = $request->newpassword;
            $user->save();

            return response()->json(['message' => 'Mot de passe modifié'], 200);
        }

        return response()->json(['message' => 'Email ou ancien mot de passe incorrect'], 401);
    }
}
