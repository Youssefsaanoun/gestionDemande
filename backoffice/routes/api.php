<?php

use App\Http\Controllers\Chat;
use App\Http\Controllers\Demande;
use App\Http\Controllers\Metrics;
use App\Http\Controllers\Notifications;
use App\Http\Controllers\User;
use Illuminate\Support\Facades\Route;

Route::get('/metrics', Metrics::class);
Route::post('/login', [User::class, 'login']);
Route::post('/register', [User::class, 'register']);
Route::post('/resetpassword', [User::class, 'forgetPassword']);

Route::middleware(['auth:api'])->group(function () {
    Route::get('/me', [User::class, 'me']);
    Route::post('/logout', [User::class, 'logout']);
});

Route::middleware(['auth:api', 'role:admin'])->group(function () {
    Route::get('/getalluser', [User::class, 'index']);
    Route::post('/adduser', [User::class, 'store']);
    Route::get('/getuserbyid/{id}', [User::class, 'show']);
    Route::put('/changeuser/{id}', [User::class, 'update']);
    Route::delete('/deletuser/{id}', [User::class, 'destroy']);
});

Route::middleware(['auth:api', 'role:admin,etudiant'])->group(function () {
    Route::get('/getalleDemandes', [Demande::class, 'index']);
    Route::post('/addDemandes', [Demande::class, 'store']);
    Route::get('/getDemandes/{id}', [Demande::class, 'show']);
    Route::put('/changeDemandes/{id}', [Demande::class, 'update']);
    Route::delete('/deleteDemande/{id}', [Demande::class, 'destroy']);
});

Route::middleware(['auth:api', 'role:admin'])->group(function () {
    Route::post('/addNotification', [Notifications::class, 'store']);
});

Route::middleware(['auth:api', 'role:admin,etudiant'])->group(function () {
    Route::get('/getalleNotifications', [Notifications::class, 'index']);
    Route::get('/getNotification/{id}', [Notifications::class, 'show']);
    Route::put('/changeNotification/{id}', [Notifications::class, 'update']);
    Route::delete('/deleteNotification/{id}', [Notifications::class, 'destroy']);
    Route::post('/readNotif/{id}', [Notifications::class, 'readNotification']);
    Route::post('/readAllNotif', [Notifications::class, 'readAll']);
});

Route::middleware(['auth:api', 'role:admin,etudiant'])->group(function () {
    Route::get('/chat/unread', [Chat::class, 'unread']);
});

Route::middleware(['auth:api', 'role:etudiant'])->group(function () {
    Route::get('/chat/messages', [Chat::class, 'myMessages']);
    Route::post('/chat/send', [Chat::class, 'send']);
});

Route::middleware(['auth:api', 'role:admin'])->group(function () {
    Route::get('/chat/conversations', [Chat::class, 'conversations']);
    Route::get('/chat/conversation/{userId}', [Chat::class, 'conversation']);
    Route::post('/chat/reply/{userId}', [Chat::class, 'reply']);
});
