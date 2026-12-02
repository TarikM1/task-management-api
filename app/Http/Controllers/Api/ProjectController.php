<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
        ]);

        $project = Project::create([
            'user_id' => $request->user()->id,
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
        ]);

        return response()->json([
            'project' => $project,
        ], 201);
    }

    public function index(Request $request){
        $projects = $request->user()->projects()->get();

        return response()->json([
            'projects' => $projects
        ], 200);
    }

    public function show(Request $request, $id)
    {
        $project = $request->user()->projects()->findOrFail($id);

        return response()->json([
            'project' => $project
        ], 200);
    }

    public function update(Request $request, $id)
    {
        $project = $request->user()->projects()->findOrFail($id);

        $validated = $request->validate([
        'name' => ['sometimes', 'required', 'string', 'max:255'],
        'description' => ['sometimes', 'nullable', 'string'],
        ]);

        $project->update($validated);

        return response()->json([
            'project' => $project
        ], 200);
    }

    public function destroy(Request $request, $id)
    {
        $project = $request->user()->projects()->findOrFail($id);

        $project->delete();

        return response()->json([
        'message' => 'Project deleted successfully',
        ], 200);
    }
}
