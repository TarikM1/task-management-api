<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\TaskController;


Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('/register', [AuthController::class, 'register']);

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->get('/me', [AuthController::class, 'me']);

Route::middleware('auth:sanctum')->post('/logout', [AuthController::class, 'logout']);

Route::middleware('auth:sanctum')->post('/projects', [ProjectController::class, 'store']);

Route::middleware('auth:sanctum')->get('/projects', [ProjectController::class, 'index']);

Route::middleware('auth:sanctum')->get('/projects/{id}', [ProjectController::class, 'show']);

Route::middleware('auth:sanctum')->patch('/projects/{id}', [ProjectController::class, 'update']);

Route::middleware('auth:sanctum')->delete('/projects/{id}', [ProjectController::class, 'destroy']);

Route::middleware('auth:sanctum')->post('/projects/{projectID}/tasks', [TaskController::class, 'store']);

Route::middleware('auth:sanctum')->get('/projects/{projectID}/tasks', [TaskController::class, 'index']);

Route::middleware('auth:sanctum')->get('/projects/{projectID}/tasks/{taskID}', [TaskController::class, 'show']);

Route::middleware('auth:sanctum')->patch('/projects/{projectID}/tasks/{taskID}', [TaskController::class, 'update']);

Route::middleware('auth:sanctum')->delete('/projects/{projectID}/tasks/{taskID}', [TaskController::class, 'destroy']);