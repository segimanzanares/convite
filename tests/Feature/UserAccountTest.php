<?php

use App\Enums\UserRole;
use App\Models\Client;
use App\Models\User;
use Illuminate\Database\QueryException;

it('ties a client user to their client', function () {
    $client = Client::factory()->create();

    $user = User::factory()->client($client)->create();

    expect($user->fresh())
        ->authenticatable_type->toBe('client')
        ->clientId()->toBe($client->id)
        ->client->toBeInstanceOf(Client::class)
        ->client->id->toBe($client->id);
});

it('refuses a user whose role does not match the account they belong to', function (Closure $makeUser) {
    expect($makeUser)->toThrow(QueryException::class, 'users_role_matches_authenticatable');
})->with([
    'an admin who belongs to a client' => fn () => User::factory()->for(Client::factory(), 'authenticatable')->create(),
    'a client user who belongs to no client' => fn () => User::factory()->create(['role' => UserRole::Client]),
]);
