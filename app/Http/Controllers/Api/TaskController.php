<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function store(Request $request, $projectID){

        $project = $request->user()->projects()->findOrFail($projectID);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'status' => ['sometimes', 'in:todo,in_progress,done'],
            'priority' => ['sometimes', 'in:low,medium,high'],
            'due_date' => ['nullable', 'date'],
        ]);

        $task = $project->tasks()->create($validated);

        return response()->json([
            'task' => $task,
        ], 201);


    }

    public function index(Request $request, $projectID)
    {
        $project = $request->user()->projects()->findOrFail($projectID);

        $tasks = $project->tasks()->get();

        return response()->json([
            'tasks' => $tasks
        ],200);
    }

    public function show(Request $request, $projectID, $taskID)
    {
        $project = $request->user()->projects()->findOrFail($projectID);

        $task = $project->tasks()->findOrFail($taskID);

        return response()->json([
        'task' => $task,
        ], 200);
    }

    public function update(Request $request, $projectID, $taskID)
    {
        $project = $request->user()->projects()->findOrFail($projectID);

        $task = $project->tasks()->findOrFail($taskID);

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'status' => ['sometimes', 'required', 'in:todo,in_progress,done'],
            'priority' => ['sometimes', 'required', 'in:low,medium,high'],
            'due_date' => ['sometimes', 'nullable', 'date'],
        ]);

        $task->update($validated);

        return response()->json([
            'task' => $task,
        ], 200);
    }

    public function destroy(Request $request, $projectID, $taskID)
    {
        $project = $request->user()->projects()->findOrFail($projectID);

        $task = $project->tasks()->findOrFail($taskID);

        $task->delete();

        return response()->json([
            'message' => 'Task deleted successfully',
        ], 200);
    }
}
