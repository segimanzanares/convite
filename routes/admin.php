<?php

use App\Http\Controllers\Admin\CheckInController;
use App\Http\Controllers\Admin\ClientController;
use App\Http\Controllers\Admin\ClientUserController;
use App\Http\Controllers\Admin\GenderRevealController;
use App\Http\Controllers\Admin\GuestController;
use App\Http\Controllers\Admin\GuestDeliveryController;
use App\Http\Controllers\Admin\GuestImportController;
use App\Http\Controllers\Admin\InvitationBriefController;
use App\Http\Controllers\Admin\InvitationContentController;
use App\Http\Controllers\Admin\InvitationController;
use App\Http\Controllers\Admin\InvitationMediaController;
use App\Http\Controllers\Admin\InvitationVideoController;
use App\Http\Controllers\Admin\LiveGalleryController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\OrderFileController;
use App\Http\Controllers\Admin\PartnerCommissionController;
use App\Http\Controllers\Admin\PartnerController;
use App\Http\Controllers\Admin\PartnerLogoController;
use App\Http\Controllers\Admin\PartnerPriceController;
use App\Http\Controllers\Admin\PartnerUserController;
use App\Http\Controllers\Admin\PaymentController;
use App\Http\Controllers\Admin\PlanController;
use App\Http\Controllers\Admin\RsvpController;
use App\Http\Controllers\Admin\SeatingController;
use App\Http\Controllers\Admin\WishController;
use Illuminate\Support\Facades\Route;

/*
| Panel sections. Admins manage everything; client users only reach their
| own invitations (see the policies and AppServiceProvider's Gate::before).
| Names are prefixed with "admin." so they do not clash with the public
| invitation routes.
*/
Route::middleware(['auth', 'verified'])->prefix('admin')->name('admin.')->group(function () {
    Route::resource('plans', PlanController::class)->except('show');

    Route::resource('clients', ClientController::class);
    Route::resource('clients.users', ClientUserController::class)->only(['create', 'store', 'destroy']);
    Route::post('clients/{client}/users/{user}/password-reset', [ClientUserController::class, 'sendPasswordReset'])->name('clients.users.password-reset');
    Route::resource('clients.orders', OrderController::class)->shallow()->except('index');
    Route::resource('orders.payments', PaymentController::class)->shallow()->only(['create', 'store', 'destroy']);
    Route::post('orders/{order}/files', [OrderFileController::class, 'store'])->name('orders.files.store');
    Route::get('files/{file}/download', [OrderFileController::class, 'download'])->name('files.download');
    Route::delete('files/{file}', [OrderFileController::class, 'destroy'])->name('files.destroy');

    Route::resource('partners', PartnerController::class);
    Route::resource('partners.users', PartnerUserController::class)->only(['create', 'store', 'destroy']);
    Route::post('partners/{partner}/users/{user}/password-reset', [PartnerUserController::class, 'sendPasswordReset'])->name('partners.users.password-reset');
    Route::post('partners/{partner}/logo', [PartnerLogoController::class, 'store'])->name('partners.logo.store');
    Route::delete('partners/{partner}/logo', [PartnerLogoController::class, 'destroy'])->name('partners.logo.destroy');
    Route::get('partners/{partner}/prices', [PartnerPriceController::class, 'edit'])->name('partners.prices.edit');
    Route::put('partners/{partner}/prices', [PartnerPriceController::class, 'update'])->name('partners.prices.update');
    Route::controller(PartnerCommissionController::class)->group(function () {
        Route::post('partners/{partner}/commissions/pay', 'payEarned')->name('partners.commissions.pay');
        Route::post('orders/{order}/commission', 'store')->name('orders.commission.store');
        Route::delete('orders/{order}/commission', 'destroy')->name('orders.commission.destroy');
    });

    Route::get('invitations/mine', [InvitationController::class, 'mine'])->name('invitations.mine');
    Route::resource('invitations', InvitationController::class)->except(['show', 'destroy']);
    Route::get('invitations/{invitation}/content', [InvitationContentController::class, 'edit'])->name('invitations.content.edit');
    Route::put('invitations/{invitation}/content', [InvitationContentController::class, 'update'])->name('invitations.content.update');
    Route::post('invitations/{invitation}/media', [InvitationMediaController::class, 'store'])->name('invitations.media.store');
    Route::get('invitations/{invitation}/brief', [InvitationBriefController::class, 'index'])->name('invitations.brief.index');
    Route::post('invitations/{invitation}/brief/link', [InvitationBriefController::class, 'regenerateLink'])->name('invitations.brief.link');
    Route::delete('invitations/{invitation}/brief/photos', [InvitationBriefController::class, 'destroyPhotos'])->name('invitations.brief.photos.destroy');
    Route::put('invitations/{invitation}/reveal', [GenderRevealController::class, 'update'])->name('invitations.reveal.update');

    // Guest lists and RSVPs only exist when the invitation's plan includes them, for admins too
    Route::middleware('invitation.feature:guest_management')->scopeBindings()->group(function () {
        Route::controller(GuestImportController::class)->prefix('invitations/{invitation}/guests/import')->name('invitations.guests.import.')->group(function () {
            Route::get('/', 'create')->name('create');
            Route::post('preview', 'preview')->name('preview');
            Route::post('/', 'store')->name('store');
        });
        Route::controller(GuestDeliveryController::class)->prefix('invitations/{invitation}/guests')->name('invitations.guests.')->group(function () {
            Route::post('email', 'emailPending')->name('email-pending');
            Route::post('{guest}/email', 'email')->name('email');
            Route::post('{guest}/sent', 'markSent')->name('mark-sent');
        });
        Route::resource('invitations.guests', GuestController::class)->except('show');
    });

    Route::middleware('invitation.feature:online_rsvp')->scopeBindings()->group(function () {
        Route::controller(RsvpController::class)->prefix('invitations/{invitation}/rsvps')->name('invitations.rsvps.')->group(function () {
            Route::get('/', 'index')->name('index');
            Route::get('export', 'export')->name('export');
            Route::delete('{rsvp}', 'destroy')->name('destroy');
        });
    });

    Route::middleware('invitation.feature:check_in')->scopeBindings()->group(function () {
        Route::controller(CheckInController::class)->prefix('invitations/{invitation}')->name('invitations.')->group(function () {
            Route::post('door-link', 'regenerateDoorLink')->name('door-link');
            Route::post('guests/{guest}/check-in', 'store')->name('guests.check-in.store');
            Route::delete('guests/{guest}/check-in', 'destroy')->name('guests.check-in.destroy');
        });
    });

    Route::middleware('invitation.feature:seating')->scopeBindings()->group(function () {
        Route::controller(SeatingController::class)->prefix('invitations/{invitation}/seating')->name('invitations.seating.')->group(function () {
            Route::get('/', 'index')->name('index');
            Route::put('/', 'update')->name('update');
            Route::get('print', 'print')->name('print');
            Route::get('board', 'board')->name('board');
        });
    });

    Route::middleware('invitation.feature:live_gallery')->scopeBindings()->group(function () {
        Route::controller(LiveGalleryController::class)->prefix('invitations/{invitation}/gallery')->name('invitations.gallery.')->group(function () {
            Route::get('/', 'index')->name('index');
            Route::get('download', 'download')->name('download');
            Route::post('link', 'regenerateLink')->name('link');
            Route::put('settings', 'updateSettings')->name('settings');
            Route::patch('{galleryPhoto}', 'updatePhoto')->name('photos.update');
            Route::delete('{galleryPhoto}', 'destroyPhoto')->name('photos.destroy');
        });
    });

    // Only invitations whose order sold the video (InvitationVideoController answers 404 to the rest)
    Route::controller(InvitationVideoController::class)->prefix('invitations/{invitation}/video')->name('invitations.video.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::post('/', 'store')->name('store');
        Route::get('download', 'download')->name('download');
        Route::get('data', 'data')->name('data');
    });

    Route::middleware('invitation.feature:wishes')->scopeBindings()->group(function () {
        Route::controller(WishController::class)->prefix('invitations/{invitation}/wishes')->name('invitations.wishes.')->group(function () {
            Route::get('/', 'index')->name('index');
            Route::get('download', 'download')->name('download');
            Route::put('settings', 'updateSettings')->name('settings');
            Route::patch('{wish}', 'update')->name('update');
            Route::delete('{wish}', 'destroy')->name('destroy');
        });
    });
});
