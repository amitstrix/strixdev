<?php

use App\Http\Controllers\AdminUserController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DepartmentController;
use App\Http\Controllers\EmailLogController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\LeaveController;
use App\Http\Controllers\PayrollController;
use App\Http\Controllers\PublicSiteController;
use App\Http\Controllers\WebsiteContentController;
use App\Http\Controllers\WebsiteEnquiryAdminController;
use App\Http\Controllers\WebsiteEnquiryController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PublicSiteController::class, 'home'])->name('home');
Route::get('/about', [PublicSiteController::class, 'about'])->name('about');
Route::get('/services', [PublicSiteController::class, 'services'])->name('services');
Route::get('/team', [PublicSiteController::class, 'team'])->name('team');
Route::get('/contact', [PublicSiteController::class, 'contact'])->name('contact');
Route::post('/contact', [WebsiteEnquiryController::class, 'store'])->middleware('throttle:5,1')->name('contact.store');

Route::middleware(['auth', 'active', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('attendance', [AttendanceController::class, 'index'])->name('attendance.index');
    Route::post('attendance/check-in', [AttendanceController::class, 'checkIn'])->name('attendance.check-in');
    Route::post('attendance/check-out', [AttendanceController::class, 'checkOut'])->name('attendance.check-out');
    Route::get('leave', [LeaveController::class, 'index'])->name('leave.index');
    Route::post('leave', [LeaveController::class, 'store'])->name('leave.store');
    Route::get('leave/{application}/document', [LeaveController::class, 'download'])->name('leave.document');
    Route::get('payroll-items/{item}/payslip', [PayrollController::class, 'payslip'])->name('payroll.payslip');
    Route::get('admin/email-logs', [EmailLogController::class, 'index'])->name('admin.email-logs.index');
    Route::get('admin/users', [AdminUserController::class, 'index'])->name('admin.users.index');
    Route::post('admin/users', [AdminUserController::class, 'store'])->name('admin.users.store');
    Route::get('admin/enquiries', [WebsiteEnquiryAdminController::class, 'index'])->name('admin.enquiries.index');
    Route::get('admin/enquiries/{enquiry}', [WebsiteEnquiryAdminController::class, 'show'])->name('admin.enquiries.show');
    Route::put('admin/enquiries/{enquiry}', [WebsiteEnquiryAdminController::class, 'update'])->name('admin.enquiries.update');
    Route::post('admin/enquiries/{enquiry}/notes', [WebsiteEnquiryAdminController::class, 'storeNote'])->name('admin.enquiries.notes.store');
    Route::delete('admin/enquiries/{enquiry}', [WebsiteEnquiryAdminController::class, 'destroy'])->name('admin.enquiries.destroy');
    Route::get('admin/website-content', [WebsiteContentController::class, 'index'])->name('admin.website-content.index');
    Route::put('admin/website-content/settings', [WebsiteContentController::class, 'updateSettings'])->name('admin.website-content.settings');
    Route::post('admin/website-content/services', [WebsiteContentController::class, 'storeService'])->name('admin.website-content.services.store');
    Route::put('admin/website-content/services/{service}', [WebsiteContentController::class, 'updateService'])->name('admin.website-content.services.update');
    Route::delete('admin/website-content/services/{service}', [WebsiteContentController::class, 'destroyService'])->name('admin.website-content.services.destroy');
    Route::post('admin/website-content/projects', [WebsiteContentController::class, 'storeProject'])->name('admin.website-content.projects.store');
    Route::put('admin/website-content/projects/{project}', [WebsiteContentController::class, 'updateProject'])->name('admin.website-content.projects.update');
    Route::delete('admin/website-content/projects/{project}', [WebsiteContentController::class, 'destroyProject'])->name('admin.website-content.projects.destroy');
    Route::post('admin/website-content/team-members', [WebsiteContentController::class, 'storeTeamMember'])->name('admin.website-content.team.store');
    Route::put('admin/website-content/team-members/{teamMember}', [WebsiteContentController::class, 'updateTeamMember'])->name('admin.website-content.team.update');
    Route::delete('admin/website-content/team-members/{teamMember}', [WebsiteContentController::class, 'destroyTeamMember'])->name('admin.website-content.team.destroy');
    Route::post('admin/website-content/testimonials', [WebsiteContentController::class, 'storeTestimonial'])->name('admin.website-content.testimonials.store');
    Route::put('admin/website-content/testimonials/{testimonial}', [WebsiteContentController::class, 'updateTestimonial'])->name('admin.website-content.testimonials.update');
    Route::delete('admin/website-content/testimonials/{testimonial}', [WebsiteContentController::class, 'destroyTestimonial'])->name('admin.website-content.testimonials.destroy');

    Route::prefix('admin')->name('admin.')->group(function (): void {
        Route::get('payroll', [PayrollController::class, 'index'])->name('payroll.index');
        Route::post('payroll', [PayrollController::class, 'store'])->name('payroll.store');
        Route::put('payroll/salaries/{employee}', [PayrollController::class, 'updateSalary'])->name('payroll.salary.update');
        Route::get('payroll/{payroll}', [PayrollController::class, 'show'])->name('payroll.show');
        Route::put('payroll/{payroll}/items/{item}', [PayrollController::class, 'adjust'])->name('payroll.items.update');
        Route::post('payroll/{payroll}/approve', [PayrollController::class, 'approve'])->name('payroll.approve');
        Route::put('leave-applications/{application}', [LeaveController::class, 'review'])->name('leave.review');
        Route::put('employees/{employee}/leave-balances/{leaveType}', [LeaveController::class, 'updateBalance'])->name('leave-balances.update');
        Route::get('attendance/export', [AttendanceController::class, 'export'])->name('attendance.export');
        Route::post('attendance', [AttendanceController::class, 'manualStore'])->name('attendance.store');
        Route::put('attendance/{attendance}', [AttendanceController::class, 'correct'])->name('attendance.correct');
        Route::resource('employees', EmployeeController::class);
        Route::put('employees/{employee}/bank-details', [EmployeeController::class, 'updateBankDetails'])->name('employees.bank-details.update');
        Route::post('employees/{employee}/documents', [EmployeeController::class, 'storeDocument'])->name('employees.documents.store');
        Route::get('employees/{employee}/documents/{document}', [EmployeeController::class, 'downloadDocument'])->name('employees.documents.download');
        Route::delete('employees/{employee}/documents/{document}', [EmployeeController::class, 'destroyDocument'])->name('employees.documents.destroy');

        Route::get('departments', [DepartmentController::class, 'index'])->name('departments.index');
        Route::post('departments', [DepartmentController::class, 'store'])->name('departments.store');
        Route::put('departments/{department}', [DepartmentController::class, 'update'])->name('departments.update');
        Route::delete('departments/{department}', [DepartmentController::class, 'destroy'])->name('departments.destroy');
        Route::post('designations', [DepartmentController::class, 'storeDesignation'])->name('designations.store');
        Route::put('designations/{designation}', [DepartmentController::class, 'updateDesignation'])->name('designations.update');
        Route::delete('designations/{designation}', [DepartmentController::class, 'destroyDesignation'])->name('designations.destroy');
    });
});

require __DIR__.'/settings.php';
