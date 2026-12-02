<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TaskManagementApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_login_and_logout(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Test User',
            'email' => 'tester@example.com',
            'password' => 'TestPassword123!',
            'password_confirmation' => 'TestPassword123!',
        ])->assertCreated();

        $token = $response->json('token');

        $this->withToken($token)
            ->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('user.email', 'tester@example.com');

        $this->withToken($token)
            ->postJson('/api/logout')
            ->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->postJson('/api/login', [
            'email' => 'tester@example.com',
            'password' => 'TestPassword123!',
        ])->assertOk()->assertJsonStructure(['user', 'token']);
    }

    public function test_guests_cannot_access_protected_routes(): void
    {
        $this->getJson('/api/projects')->assertUnauthorized();

        $this->postJson('/api/projects', [
            'name' => 'Unauthorized Project',
        ])->assertUnauthorized();

        $this->getJson('/api/projects/1/tasks')->assertUnauthorized();
    }

    public function test_project_crud(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/projects', [
            'name' => 'EuroDrive',
            'description' => 'Car marketplace',
        ])->assertCreated();

        $projectId = $response->json('project.id');

        $this->getJson('/api/projects')
            ->assertOk()
            ->assertJsonCount(1, 'projects');

        $this->getJson("/api/projects/{$projectId}")
            ->assertOk()
            ->assertJsonPath('project.name', 'EuroDrive');

        $this->patchJson("/api/projects/{$projectId}", [
            'name' => 'EuroDrive 2.0',
        ])->assertOk()
          ->assertJsonPath('project.name', 'EuroDrive 2.0')
          ->assertJsonPath('project.description', 'Car marketplace');

        $this->deleteJson("/api/projects/{$projectId}")
            ->assertOk();

        $this->getJson("/api/projects/{$projectId}")
            ->assertNotFound();
    }

    public function test_task_crud(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $project = $user->projects()->create([
            'name' => 'EuroDrive',
        ]);

        $url = "/api/projects/{$project->id}/tasks";

        $response = $this->postJson($url, [
            'title' => 'Implement search filters',
            'priority' => 'high',
        ])->assertCreated()
          ->assertJsonPath('task.project_id', $project->id);

        $taskId = $response->json('task.id');

        $this->getJson($url)
            ->assertOk()
            ->assertJsonCount(1, 'tasks');

        $this->getJson("{$url}/{$taskId}")
            ->assertOk()
            ->assertJsonPath('task.status', 'todo');

        $this->patchJson("{$url}/{$taskId}", [
            'status' => 'done',
        ])->assertOk()
          ->assertJsonPath('task.status', 'done');

        $this->deleteJson("{$url}/{$taskId}")
            ->assertOk();

        $this->getJson("{$url}/{$taskId}")
            ->assertNotFound();
    }

    public function test_invalid_data_returns_422(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $project = $user->projects()->create([
            'name' => 'Test Project',
        ]);

        $this->patchJson("/api/projects/{$project->id}", [
            'name' => '',
        ])->assertUnprocessable()
          ->assertJsonValidationErrors('name');

        $this->postJson("/api/projects/{$project->id}/tasks", [
            'title' => '',
            'priority' => 'urgent',
        ])->assertUnprocessable()
          ->assertJsonValidationErrors(['title', 'priority']);

        $task = $project->tasks()->create([
            'title' => 'Test Task',
        ]);

        $this->patchJson(
            "/api/projects/{$project->id}/tasks/{$task->id}",
            ['status' => 'invalid']
        )->assertUnprocessable()
         ->assertJsonValidationErrors('status');
    }

    public function test_users_cannot_access_other_users_data(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();

        $project = $owner->projects()->create([
            'name' => 'Private Project',
        ]);

        $task = $project->tasks()->create([
            'title' => 'Private Task',
        ]);

        Sanctum::actingAs($other);

        $projectUrl = "/api/projects/{$project->id}";
        $taskUrl = "{$projectUrl}/tasks/{$task->id}";

        $this->getJson($projectUrl)->assertNotFound();

        $this->patchJson($projectUrl, [
            'name' => 'Hacked',
        ])->assertNotFound();

        $this->deleteJson($projectUrl)->assertNotFound();

        $this->getJson("{$projectUrl}/tasks")->assertNotFound();

        $this->postJson("{$projectUrl}/tasks", [
            'title' => 'Unauthorized Task',
        ])->assertNotFound();

        $this->getJson($taskUrl)->assertNotFound();

        $this->patchJson($taskUrl, [
            'status' => 'done',
        ])->assertNotFound();

        $this->deleteJson($taskUrl)->assertNotFound();

        $this->assertDatabaseHas('projects', [
            'id' => $project->id,
            'name' => 'Private Project',
        ]);

        $this->assertDatabaseHas('tasks', [
            'id' => $task->id,
            'title' => 'Private Task',
        ]);
    }

    public function test_tasks_cannot_be_accessed_through_wrong_project(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $firstProject = $user->projects()->create([
            'name' => 'First Project',
        ]);

        $secondProject = $user->projects()->create([
            'name' => 'Second Project',
        ]);

        $task = $firstProject->tasks()->create([
            'title' => 'First Project Task',
        ]);

        $url = "/api/projects/{$secondProject->id}/tasks/{$task->id}";

        $this->getJson($url)->assertNotFound();

        $this->patchJson($url, [
            'status' => 'done',
        ])->assertNotFound();

        $this->deleteJson($url)->assertNotFound();
    }

    public function test_deleting_project_deletes_its_tasks(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $project = $user->projects()->create([
            'name' => 'Temporary Project',
        ]);

        $task = $project->tasks()->create([
            'title' => 'Temporary Task',
        ]);

        $this->deleteJson("/api/projects/{$project->id}")
            ->assertOk();

        $this->assertDatabaseMissing('projects', [
            'id' => $project->id,
        ]);

        $this->assertDatabaseMissing('tasks', [
            'id' => $task->id,
        ]);
    }
}