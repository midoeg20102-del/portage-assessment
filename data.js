<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>نظام بورتيج للتقييم النمائي | Portage Assessment</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['Cairo', 'sans-serif'],
          },
          colors: {
            primary: '#1d4ed8',
            secondary: '#7c3aed',
          }
        }
      }
    }
  </script>
  <style>
    body {
      font-family: 'Cairo', sans-serif;
      background-color: #f1f5f9;
      color: #0f172a;
    }
    .glass-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05);
    }
    /* Print / PDF Styles matching ReportActivity.java */
    @media print {
      body {
        background: #ffffff !important;
        margin: 0;
        padding: 0;
        font-size: 11px;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      .no-print {
        display: none !important;
      }
      .print-only {
        display: block !important;
      }
      .print-container {
        box-shadow: none !important;
        border: none !important;
        padding: 0 !important;
        margin: 0 !important;
        width: 100% !important;
        max-width: 100% !important;
      }
      .domain-section {
        page-break-inside: avoid;
        break-inside: avoid;
        margin-bottom: 14px;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        font-size: 10px;
      }
      th, td {
        border: 1px solid #cbd5e1 !important;
        padding: 4px 6px !important;
      }
      th {
        background-color: #1d4ed8 !important;
        color: #ffffff !important;
      }
      .row-failed {
        background-color: #fee2e2 !important;
      }
      .row-skipped {
        background-color: #fef3c7 !important;
      }
      .row-correct {
        background-color: #dcfce7 !important;
      }
    }
  </style>
</head>
<body class="min-h-screen flex flex-col">

  <!-- Toast Notification -->
  <div id="toast" class="fixed bottom-5 left-5 z-50 hidden transform transition-all duration-300 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-sm font-semibold no-print">
    <span id="toast-icon">ℹ️</span>
    <span id="toast-msg"></span>
  </div>

  <!-- Loading Overlay -->
  <div id="loading-overlay" class="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 hidden items-center justify-center no-print">
    <div class="bg-white p-6 rounded-2xl shadow-xl flex flex-col items-center gap-3">
      <div class="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p id="loading-text" class="text-slate-700 font-bold text-sm">جاري التحميل...</p>
    </div>
  </div>

  <!-- ==================== 1. AUTH VIEW ==================== -->
  <div id="view-auth" class="hidden flex-1 flex items-center justify-center p-4 bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900">
    <div class="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8">
      <div class="text-center mb-6">
        <div class="w-16 h-16 bg-blue-100 text-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-3 text-3xl font-extrabold shadow-inner">
          📊
        </div>
        <h1 class="text-2xl font-extrabold text-slate-800">برنامج بورتيج للتقييم النمائي</h1>
        <p class="text-slate-500 text-sm mt-1">منصة التقييم السحابي وإصدار التقارير المعتمدة</p>
      </div>

      <!-- Auth Tabs -->
      <div class="flex bg-slate-100 p-1 rounded-xl mb-6">
        <button id="tab-login" onclick="switchAuthTab('login')" class="flex-1 py-2 text-sm font-bold rounded-lg bg-white text-blue-700 shadow-sm transition">
          تسجيل الدخول
        </button>
        <button id="tab-register" onclick="switchAuthTab('register')" class="flex-1 py-2 text-sm font-bold rounded-lg text-slate-600 hover:text-slate-900 transition">
          إنشاء حساب جديد
        </button>
      </div>

      <!-- Login Form -->
      <form id="form-login" onsubmit="handleLogin(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">البريد الإلكتروني</label>
          <input type="email" id="login-email" required placeholder="name@example.com" dir="ltr"
            class="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none text-left" />
        </div>
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">كلمة المرور</label>
          <input type="password" id="login-password" required placeholder="••••••••" dir="ltr"
            class="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none text-left" />
        </div>
        <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-600/30 transition">
          دخول إلى النظام
        </button>
      </form>

      <!-- Register Form -->
      <form id="form-register" onsubmit="handleRegister(event)" class="space-y-4 hidden">
        <div class="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-800">
          💡 <strong>ملاحظة:</strong> أول حساب يتم تسجيله في النظام يحصل تلقائياً على صلاحية <strong>مدير النظام (Admin)</strong> لإدارة المستخدمين والحالات.
        </div>
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">الاسم الكامل (الأخصائي)</label>
          <input type="text" id="reg-name" required placeholder="أ. محمود عبدالرازق"
            class="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none" />
        </div>
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">البريد الإلكتروني</label>
          <input type="email" id="reg-email" required placeholder="name@example.com" dir="ltr"
            class="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none text-left" />
        </div>
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">كلمة المرور (6 أحرف على الأقل)</label>
          <input type="password" id="reg-password" required minlength="6" placeholder="••••••••" dir="ltr"
            class="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none text-left" />
        </div>
        <button type="submit" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-emerald-600/30 transition">
          إنشاء الحساب والدخول
        </button>
      </form>
    </div>
  </div>

  <!-- ==================== NAVBAR (Authenticated) ==================== -->
  <header id="main-navbar" class="hidden bg-white border-b border-slate-200 sticky top-0 z-30 no-print">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
      <div class="flex items-center gap-3 cursor-pointer" onclick="navigateTo('dashboard')">
        <div class="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center font-extrabold text-xl shadow">
          ب
        </div>
        <div>
          <h1 class="font-extrabold text-slate-800 text-base sm:text-lg leading-tight">بورتيج للتقييم النمائي</h1>
          <p class="text-[11px] text-slate-500 hidden sm:block">نظام التقييم والخطط الفردية</p>
        </div>
      </div>

      <div class="flex items-center gap-2 sm:gap-4">
        <button onclick="navigateTo('dashboard')" class="px-3 py-2 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-100 transition">
          📋 الحالات
        </button>
        <button id="nav-admin-btn" onclick="navigateTo('admin')" class="hidden px-3 py-2 rounded-lg text-sm font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 transition">
          👥 إدارة المستخدمين
        </button>
        <div class="h-6 w-px bg-slate-200 hidden sm:block"></div>
        <div class="text-left hidden md:block">
          <div id="nav-user-name" class="text-xs font-bold text-slate-800"></div>
          <div id="nav-user-role" class="text-[10px] font-semibold text-blue-600"></div>
        </div>
        <button onclick="handleLogout()" title="تسجيل خروج" class="px-3 py-2 rounded-lg text-sm font-bold text-rose-600 hover:bg-rose-50 transition">
          خروج
        </button>
      </div>
    </div>
  </header>

  <!-- ==================== 2. DASHBOARD VIEW ==================== -->
  <main id="view-dashboard" class="hidden flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
    <!-- Top Stats & Actions -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
      <div>
        <h2 class="text-2xl font-extrabold text-slate-800">لوحة متابعة الحالات</h2>
        <p id="dashboard-subtitle" class="text-sm text-slate-500 mt-0.5">إدارة ملفات الأطفال، استكمال التقييمات، واستخراج تقارير PDF</p>
      </div>
      <button onclick="openNewCaseModal()" class="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-3 rounded-xl shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 transition">
        <span class="text-lg">➕</span>
        <span>إضافة حالة جديدة</span>
      </button>
    </div>

    <!-- Stats Row -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="glass-card rounded-2xl p-4">
        <div class="text-xs font-bold text-slate-500">إجمالي الحالات</div>
        <div id="stat-total-cases" class="text-2xl font-extrabold text-slate-800 mt-1">0</div>
      </div>
      <div class="glass-card rounded-2xl p-4">
        <div class="text-xs font-bold text-slate-500">تقييمات مكتملة</div>
        <div id="stat-completed-cases" class="text-2xl font-extrabold text-emerald-600 mt-1">0</div>
      </div>
      <div class="glass-card rounded-2xl p-4">
        <div class="text-xs font-bold text-slate-500">قيد التقييم</div>
        <div id="stat-inprogress-cases" class="text-2xl font-extrabold text-amber-600 mt-1">0</div>
      </div>
      <div class="glass-card rounded-2xl p-4">
        <div class="text-xs font-bold text-slate-500">الحالات المثبتة</div>
        <div id="stat-pinned-cases" class="text-2xl font-extrabold text-blue-600 mt-1">0</div>
      </div>
    </div>

    <!-- Search & Filter Bar -->
    <div class="glass-card rounded-2xl p-4 mb-6 flex flex-col sm:flex-row gap-3">
      <div class="flex-1 relative">
        <input type="text" id="search-cases" oninput="renderCasesList()" placeholder="🔍 ابحث باسم الطفل أو اسم الأخصائي..."
          class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm" />
      </div>
      <select id="filter-cases" onchange="renderCasesList()" class="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 outline-none">
        <option value="all">جميع الحالات</option>
        <option value="pinned">المثبتة فقط 📌</option>
        <option value="completed">المكتملة فقط ✅</option>
        <option value="inprogress">قيد التقييم ⏳</option>
      </select>
      <select id="sort-cases" onchange="renderCasesList()" class="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 outline-none">
        <option value="newest">الأحدث أولاً</option>
        <option value="oldest">الأقدم أولاً</option>
        <option value="name">الترتيب الأبجدي</option>
      </select>
    </div>

    <!-- Cases Grid -->
    <div id="cases-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <!-- Populated dynamically -->
    </div>

    <div id="cases-empty" class="hidden glass-card rounded-2xl p-12 text-center">
      <div class="text-5xl mb-3">📂</div>
      <h3 class="text-lg font-extrabold text-slate-800">لا توجد حالات مطابقة للبحث</h3>
      <p class="text-sm text-slate-500 mt-1 mb-4">ابدأ بإضافة حالة جديدة لتقييمها وفق مقياس بورتيج النمائي</p>
      <button onclick="openNewCaseModal()" class="bg-blue-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm">
        ➕ إضافة أول حالة
      </button>
    </div>
  </main>

  <!-- ==================== 3. TEST / ASSESSMENT VIEW ==================== -->
  <main id="view-test" class="hidden flex-1 max-w-4xl w-full mx-auto px-4 py-6">
    <!-- Top Bar -->
    <div class="glass-card rounded-2xl p-4 mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <div class="flex items-center gap-2">
          <span class="bg-blue-100 text-blue-800 text-xs font-extrabold px-2.5 py-1 rounded-lg">جاري التقييم</span>
          <h2 id="test-case-name" class="font-extrabold text-slate-800 text-lg"></h2>
        </div>
        <p id="test-case-age" class="text-xs text-slate-500 mt-1"></p>
      </div>
      <div class="flex items-center gap-2">
        <button onclick="saveAndExitTest()" class="bg-slate-800 hover:bg-slate-900 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl transition">
          💾 حفظ وعودة للتقرير
        </button>
      </div>
    </div>

    <!-- Domain Selector Tabs -->
    <div id="test-domain-tabs" class="flex gap-2 overflow-x-auto pb-2 mb-4">
      <!-- Populated dynamically -->
    </div>

    <!-- Progress Card -->
    <div class="glass-card rounded-2xl p-4 mb-5">
      <div class="flex justify-between items-center text-xs font-bold mb-2">
        <span id="test-domain-title" class="text-blue-700 text-sm"></span>
        <span id="test-progress-text" class="text-slate-600"></span>
      </div>
      <div class="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
        <div id="test-progress-bar" class="bg-blue-600 h-2.5 rounded-full transition-all duration-300" style="width: 0%"></div>
      </div>
      <div class="flex justify-between items-center mt-2 text-[11px] text-slate-500">
        <span>إخفاقات متتالية حالية: <strong id="test-consecutive-no" class="text-rose-600">0</strong> / 7 (قاعدة التوقف)</span>
        <span>العمر المكتسب بالمجال: <strong id="test-domain-days" class="text-emerald-700">0 يوم</strong></span>
      </div>
    </div>

    <!-- Question Card -->
    <div class="glass-card rounded-3xl p-6 sm:p-10 text-center relative">
      <div class="inline-block bg-purple-100 text-purple-800 text-xs font-extrabold px-4 py-1.5 rounded-full mb-4" id="test-age-category">
        الفئة العمرية
      </div>

      <div id="test-prev-answer-badge" class="hidden mb-3">
        <span class="px-3 py-1 rounded-full text-xs font-extrabold"></span>
      </div>

      <div class="min-h-[120px] flex items-center justify-center my-4">
        <h3 id="test-question-text" class="text-xl sm:text-2xl font-extrabold text-slate-800 leading-relaxed">
          نص السؤال يظهر هنا
        </h3>
      </div>

      <!-- Yes / No Buttons -->
      <div class="grid grid-cols-2 gap-4 max-w-lg mx-auto mt-8">
        <button onclick="answerQuestion(true)" id="btn-yes"
          class="bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold py-4 px-6 rounded-2xl text-lg shadow-lg shadow-emerald-600/25 transition flex items-center justify-center gap-2">
          <span>✅</span>
          <span>نعم (يؤدي المهارة)</span>
        </button>
        <button onclick="answerQuestion(false)" id="btn-no"
          class="bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-extrabold py-4 px-6 rounded-2xl text-lg shadow-lg shadow-rose-600/25 transition flex items-center justify-center gap-2">
          <span>❌</span>
          <span>لا (لا يؤديها)</span>
        </button>
      </div>

      <!-- Navigation Footer -->
      <div class="flex items-center justify-between border-t border-slate-100 mt-8 pt-4">
        <button onclick="prevQuestion()" class="px-4 py-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition">
          ➡️ السؤال السابق
        </button>
        <span id="test-question-counter" class="text-xs font-bold text-slate-400"></span>
        <button onclick="nextQuestion()" class="px-4 py-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition">
          السؤال التالي ⬅️
        </button>
      </div>
    </div>
  </main>

  <!-- ==================== 4. REPORT VIEW ==================== -->
  <main id="view-report" class="hidden flex-1 max-w-5xl w-full mx-auto px-4 py-6">
    <!-- Action Toolbar (Hidden in Print) -->
    <div class="glass-card rounded-2xl p-4 mb-6 flex flex-wrap items-center justify-between gap-3 no-print">
      <button onclick="navigateTo('dashboard')" class="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition">
        ➡️ العودة للحالات
      </button>
      <div class="flex flex-wrap items-center gap-2">
        <button onclick="openEditDomainsModal()" class="px-4 py-2.5 rounded-xl text-sm font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 transition">
          ✏️ استكمال / تعديل مجال
        </button>
        <button onclick="window.print()" class="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/25 transition flex items-center gap-2">
          <span>🖨️</span>
          <span>طباعة / حفظ كـ PDF</span>
        </button>
      </div>
    </div>

    <!-- Printable Report Container -->
    <div class="glass-card rounded-3xl p-6 sm:p-10 print-container bg-white">
      <!-- Report Header -->
      <div class="border-b-2 border-blue-600 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-extrabold text-blue-700">تقرير تقييم بورتيج النمائي</h1>
          <p class="text-xs text-slate-500 mt-1">Portage Guide to Early Education - Developmental Assessment Report</p>
        </div>
        <div class="text-left sm:text-right text-xs text-slate-600 space-y-1">
          <div><strong>رقم التقرير:</strong> <span id="rep-number" dir="ltr"></span></div>
          <div><strong>تاريخ التقييم:</strong> <span id="rep-test-date"></span></div>
        </div>
      </div>

      <!-- Child Info Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-6">
        <div>
          <div class="text-xs text-slate-500">اسم الحالة</div>
          <div id="rep-name" class="font-extrabold text-slate-900 text-base mt-0.5"></div>
        </div>
        <div>
          <div class="text-xs text-slate-500">تاريخ الميلاد</div>
          <div id="rep-dob" class="font-bold text-slate-800 text-sm mt-0.5"></div>
        </div>
        <div>
          <div class="text-xs text-slate-500">العمر الزمني وقت التقييم</div>
          <div id="rep-chrono-age" class="font-bold text-slate-800 text-sm mt-0.5"></div>
        </div>
        <div>
          <div class="text-xs text-slate-500">العمر التطوري العام / النسبة</div>
          <div class="font-extrabold text-blue-700 text-sm mt-0.5">
            <span id="rep-overall-age"></span> (<span id="rep-overall-dq"></span>%)
          </div>
        </div>
      </div>

      <!-- Summary Table -->
      <div class="mb-6">
        <h3 class="font-extrabold text-slate-800 text-base mb-3">ملخص النتائج حسب المجالات النمائية</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-center border-collapse text-sm">
            <thead>
              <tr class="bg-blue-600 text-white">
                <th class="p-3 border border-blue-700">المجال النمائي</th>
                <th class="p-3 border border-blue-700">العمر التطوري (سنوات/شهور/أيام)</th>
                <th class="p-3 border border-blue-700">العمر التطوري (بالشهور)</th>
                <th class="p-3 border border-blue-700">نسبة النمو (DQ)</th>
              </tr>
            </thead>
            <tbody id="rep-summary-tbody">
              <!-- Populated dynamically -->
            </tbody>
          </table>
        </div>
      </div>

      <!-- Bar Chart -->
      <div class="mb-8 p-4 border border-slate-200 rounded-2xl bg-white domain-section">
        <h3 class="font-extrabold text-slate-800 text-sm mb-3 text-center">الرسم البياني لنسب النمو across المجالات (%)</h3>
        <div class="relative h-64 w-full max-w-2xl mx-auto">
          <canvas id="reportChart"></canvas>
        </div>
      </div>

      <!-- Detailed Breakdown Filter (Hidden in Print) -->
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4 border-t border-slate-200 pt-6 no-print">
        <h3 class="font-extrabold text-slate-800 text-lg">تفاصيل البنود والمهارات (الخطة الفردية)</h3>
        <div class="flex gap-2 text-xs">
          <button onclick="setReportItemFilter('all')" id="rep-filter-all" class="px-3 py-1.5 rounded-lg font-bold bg-blue-600 text-white">الكل</button>
          <button onclick="setReportItemFilter('failed')" id="rep-filter-failed" class="px-3 py-1.5 rounded-lg font-bold bg-rose-100 text-rose-800">يحتاج تنمية ❌</button>
          <button onclick="setReportItemFilter('skipped')" id="rep-filter-skipped" class="px-3 py-1.5 rounded-lg font-bold bg-amber-100 text-amber-800">تم التخطي ⚠️</button>
          <button onclick="setReportItemFilter('correct')" id="rep-filter-correct" class="px-3 py-1.5 rounded-lg font-bold bg-emerald-100 text-emerald-800">مكتسب ✅</button>
        </div>
      </div>

      <!-- Detailed Domain Tables -->
      <div id="rep-details-container" class="space-y-6">
        <!-- Populated dynamically -->
      </div>
    </div>
  </main>

  <!-- ==================== 5. ADMIN USERS VIEW ==================== -->
  <main id="view-admin" class="hidden flex-1 max-w-6xl w-full mx-auto px-4 py-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div>
        <h2 class="text-2xl font-extrabold text-slate-800">إدارة المستخدمين والصلاحيات</h2>
        <p class="text-sm text-slate-500 mt-0.5">إنشاء حسابات للأخصائيين والتحكم في صلاحيات الدخول</p>
      </div>
      <button onclick="openCreateUserModal()" class="bg-purple-600 hover:bg-purple-700 text-white font-bold px-5 py-3 rounded-xl shadow-lg shadow-purple-600/20 flex items-center gap-2 transition">
        <span>➕</span>
        <span>إضافة أخصائي / مستخدم جديد</span>
      </button>
    </div>

    <div class="glass-card rounded-2xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-right text-sm">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-700">
            <tr>
              <th class="p-4 font-extrabold">الاسم</th>
              <th class="p-4 font-extrabold">البريد الإلكتروني</th>
              <th class="p-4 font-extrabold">الصلاحية</th>
              <th class="p-4 font-extrabold">الحالة</th>
              <th class="p-4 font-extrabold">إجراءات</th>
            </tr>
          </thead>
          <tbody id="admin-users-tbody" class="divide-y divide-slate-100">
            <!-- Populated dynamically -->
          </tbody>
        </table>
      </div>
    </div>
  </main>

  <!-- ==================== MODALS ==================== -->

  <!-- Modal: Add New Case -->
  <div id="modal-new-case" class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 hidden items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
      <div class="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
        <h3 class="text-lg font-extrabold text-slate-800">إضافة حالة تقييم جديدة</h3>
        <button onclick="closeModal('modal-new-case')" class="text-slate-400 hover:text-slate-700 text-xl font-bold">✕</button>
      </div>
      <form onsubmit="handleCreateCase(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">اسم الطفل / الحالة</label>
          <input type="text" id="new-case-name" required placeholder="مثال: أحمد محمد علي"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">تاريخ الميلاد</label>
            <input type="date" id="new-case-dob" required
              class="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">تاريخ التقييم</label>
            <input type="date" id="new-case-testdate" required
              class="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none" />
          </div>
        </div>
        <div>
          <div class="flex justify-between items-center mb-2">
            <label class="block text-xs font-bold text-slate-700">المجالات المطلوب تقييمها</label>
            <button type="button" onclick="toggleAllDomainsCheckbox()" class="text-xs text-blue-600 font-bold hover:underline">تحديد / إلغاء الكل</button>
          </div>
          <div id="new-case-domains-list" class="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <!-- Checkboxes populated dynamically -->
          </div>
        </div>
        <div class="flex gap-3 pt-2">
          <button type="submit" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow transition">
            بدء التقييم الآن 🚀
          </button>
          <button type="button" onclick="closeModal('modal-new-case')" class="px-5 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition">
            إلغاء
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal: Stop Rule Alert -->
  <div id="modal-stop-rule" class="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 hidden items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl text-center">
      <div class="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
        🛑
      </div>
      <h3 class="text-xl font-extrabold text-slate-800 mb-2">قاعدة التوقف (Stop Rule)</h3>
      <p id="stop-rule-msg" class="text-sm text-slate-600 leading-relaxed mb-6"></p>
      <div class="flex flex-col gap-2.5">
        <button id="btn-stop-rule-confirm" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow transition">
          الانتقال للمجال التالي
        </button>
        <button onclick="closeModal('modal-stop-rule')" class="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-sm transition">
          مراجعة الإجابات السابقة
        </button>
      </div>
    </div>
  </div>

  <!-- Modal: Edit Specific Domain from Report -->
  <div id="modal-edit-domains" class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 hidden items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
      <div class="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
        <h3 class="text-lg font-extrabold text-slate-800">اختر المجال لاستكماله أو تعديله</h3>
        <button onclick="closeModal('modal-edit-domains')" class="text-slate-400 hover:text-slate-700 text-xl font-bold">✕</button>
      </div>
      <div id="edit-domains-list" class="space-y-2.5 max-h-[60vh] overflow-y-auto">
        <!-- Populated dynamically -->
      </div>
    </div>
  </div>

  <!-- Modal: Create User (Admin) -->
  <div id="modal-create-user" class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 hidden items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
      <div class="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
        <h3 class="text-lg font-extrabold text-slate-800">إضافة حساب أخصائي جديد</h3>
        <button onclick="closeModal('modal-create-user')" class="text-slate-400 hover:text-slate-700 text-xl font-bold">✕</button>
      </div>
      <form onsubmit="handleAdminCreateUser(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">الاسم الكامل</label>
          <input type="text" id="admin-new-name" required placeholder="أ. سارة أحمد"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-300 outline-none" />
        </div>
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">البريد الإلكتروني للدخول</label>
          <input type="email" id="admin-new-email" required placeholder="sara@center.com" dir="ltr"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-300 outline-none text-left" />
        </div>
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">كلمة المرور</label>
          <input type="text" id="admin-new-password" required minlength="6" placeholder="123456" dir="ltr"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-300 outline-none text-left" />
        </div>
        <div class="flex gap-3 pt-2">
          <button type="submit" class="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-xl shadow transition">
            إنشاء الحساب
          </button>
          <button type="button" onclick="closeModal('modal-create-user')" class="px-5 py-3 rounded-xl font-bold text-slate-600 bg-slate-100">
            إلغاء
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- ==================== EMBEDDED PORTAGE DATA & APP LOGIC ==================== -->
  <script>
    // 1. SUPABASE CONFIGURATION
    const SUPABASE_URL = "https://waiaftrctremszeupeiq.supabase.co";
    const SUPABASE_ANON_KEY = "sb_publishable_FzVBCkl9s416VgFCzVUG4w_9dE5a7jc";
    const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    // 2. COMPLETE PORTAGE DOMAINS & QUESTIONS (570 Items across 6 Domains)
    window PORTAGE_DOMAINS = [{"domain_name": "نمو الرضيع (Infant Development)", "age_categories": [{"category_name": "From birth", "questions": [{"id": "1", "text": "المؤثرات البصرية العامة \"أقل من ستة أسابيع\""}, {"id": "2", "text": "التأثير البصري العام \" ستة أسابيع واكبر \""}, {"id": "3", "text": "إثارة الإحساسات اللمسية العامة تحت ستة أسابيع"}, {"id": "4", "text": "إثارة الاحساسات اللمسية العامة تحت ستة أسابيع واكبر"}, {"id": "5", "text": "التأثيرات السمعية العامة تحت ستة أسابيع"}, {"id": "6", "text": "إثارة الاحساسات السمعية العامة تحت ستة أسابيع واكبر"}, {"id": "7", "text": "يرضع يمص"}, {"id": "8", "text": "يحرك الرأس إلى الجانب بينما يكون مستلقيا على ظهره"}, {"id": "9", "text": "يفتتح الفم لتلقي زجاجة الرضاعة أو الصدر عند ملامسة الحلمة للفم"}, {"id": "10", "text": "يظهر حساسية للتلامس الجسدي بان يهدأ أو يبكي أو يحرك جسمه"}, {"id": "11", "text": "يدير الرأس باتجاه الحلمة عند لمس خده"}, {"id": "12", "text": "ينظر باتجاه الصوت أو يغير حركات الجسم كاستجابة للصوت"}, {"id": "13", "text": "ينظر لشخص يحاول أن يشد انتباهه بالتحدث إليه أو الحركة"}, {"id": "14", "text": "يهدأ أو يغير حركة الجسم كاستجابة لصوت شخص كبير"}, {"id": "15", "text": "يظهر إما بحركات الجسم أو التوقف عن البكاء استجابته لصوت شخص كبير"}, {"id": "16", "text": "يرفع رأسه من على الكتف ويحافظ على وضعه للحظات حينما يكون الطفل محمولا ورأسه على كتف من يحمله"}, {"id": "17", "text": "يبكي بطريقة مختلفة طبقا لنوع الازعاجات"}, {"id": "18", "text": "ينام في أوقات مناسبة"}, {"id": "19", "text": "يحرك الذراعين حوله بدون اتجاه معين"}, {"id": "20", "text": "يتابع بالنظر أداة تحركت عبر خط منتصف الجسم"}, {"id": "21", "text": "يبتسم"}, {"id": "22", "text": "يتبع الضوء بالعينين وإدارة الرأس"}, {"id": "23", "text": "يتتبع الصوت بإدارة الرأس"}, {"id": "24", "text": "يدرك يده"}, {"id": "25", "text": "يرفس بعنف عندما يكون مستلقيا على ظهره"}, {"id": "26", "text": "يفتح الفم ويبدأ بالمص قبل ملامسة الحلمة الفم"}, {"id": "27", "text": "يحافظ على التواصل البصري لمدة 3 ثواني"}, {"id": "28", "text": "يحرك رأسه إلى أعلى اسفل الجانبين بينما هو مستلق على بطنه"}, {"id": "29", "text": "يضرب بعنف على أداة"}, {"id": "30", "text": "يرفع الرأس ويحفظه لمدة 5 ثوان بينما يكون الطفل على بطنه"}, {"id": "31", "text": "يتتبع أداة بواسطة العين لمساحة تقدر ب 180 درجة"}, {"id": "32", "text": "يبحث عن الصوت بإدارة الرأس باتجاه الصوت"}, {"id": "33", "text": "يتحكم بالرأس والكتفين عند الجلوس مسنودا بوسادة"}, {"id": "34", "text": "يناغي ويناجي عندما يكون مكتفيا باحتياجاته"}, {"id": "35", "text": "يمد يده نحو الأشياء ويحاول الإمساك بها"}, {"id": "36", "text": "يجعل الرأس قائما وثابتا عندما يكون الطفل محمولا عموديا"}, {"id": "37", "text": "يمسك أدوات باستعمال الكف لمدة 30 ثانية ويسقطها بدون قصد"}, {"id": "38", "text": "يعيد صوته الشخصي"}, {"id": "39", "text": "يحافظ على رأسه وصدره منتصبين أثناء استلقائه على بطنه مستندا على ساعديه"}, {"id": "40", "text": "يفتح الفم عندما يشاهد ملعقة عليها طعام"}, {"id": "41", "text": "يضحك"}, {"id": "42", "text": "يتعرف على أفراد العائلة بالابتسامة أو التوقف عن البكاء"}, {"id": "43", "text": "يحاول الدحدرة باستعمال الكتفين"}, {"id": "44", "text": "يحرك الإبهام مقابل الأربع أصابع الأخرى"}, {"id": "45", "text": "يثرثر الكلام غير المفهوم ) سلسلة من عدة مقاطع)"}]}]}, {"domain_name": "التنشئة الاجتماعية (Socialization)", "age_categories": [{"category_name": "من صفر إلى 1 (0-1 year)", "questions": [{"id": "1", "text": "يلاحظ شخصاً يتحرك أمام360/8 بصره مباشرة"}, {"id": "2", "text": "يبتسم استجابة لاهتمام شخص بالغ به"}, {"id": "3", "text": "يصدر أصواتاً استجابة للاهتمام"}, {"id": "4", "text": "ينظر إلى يديه، وغالباً ما يبتسم ويصدر أصواتاً"}, {"id": "5", "text": "يستجيب لوجوده في محيط الأسرة بأن يبتسم، أو يصدر أصواتاً، أو يكف عن البكاء"}, {"id": "6", "text": "يبتسم استجابة لتغييرات وجوه الآخرين"}, {"id": "7", "text": "يبتسم ويصدر أصواتاً لصورة منعكسة بالمرآة"}, {"id": "8", "text": "يربت على قسمات وجه البالغ ويجذ بها الشعر، الأنف، النظارة ... الخ)"}, {"id": "9", "text": "يمد ذراعيه للأشياء التي تقدم له"}, {"id": "10", "text": "يمد ذراعيه للأشخاص المألوفين له"}, {"id": "11", "text": "يمد ذراعيه، ويربت على صورة فى مرآة، أو على طفل آخر"}, {"id": "12", "text": "يمسك الأشياء التي تقدم له، ويتفحصها لمدة دقيقة على الأقل"}, {"id": "13", "text": "يهز الأشياء التي توضع في يده، أو يضغط عليها، محدثاً أصواتاً غير مقصود"}, {"id": "14", "text": "يلعب بدون متابعة لمدة عشر دقائق"}, {"id": "15", "text": "غالباً ما ينشد الاتصال البصري مع من يهتم به لمدة :32 دقائق"}, {"id": "16", "text": "يلعب بمفرده بسرور، بينما يمارس شخص بالغ نشاطه بجواره لمدة 20:15 دقيقة"}, {"id": "17", "text": "يصدر أصواتاً لجذب الانتباه إليه"}, {"id": "18", "text": "يقلد لعبة الاستخفاء ثم * لعبة بخ * # لعبة دي يا عيني أو استغماية."}, {"id": "19", "text": "يصفق بيديه * سقف سوسة # *) + مقلداً البالغين"}, {"id": "20", "text": "يلوح بيده باي باي\"\" مقلداً البالغين"}, {"id": "21", "text": "يرفع ذراعيه مقلداً البالغين كهذا القدر * قد كده * # ها الاد #\"\""}, {"id": "22", "text": "يقدم اللعبة، أو الأشياء، أو قطعة من الطعام للشخص البالغ، لكنه لا يتركها له دائماً"}, {"id": "23", "text": "يحتضن الأشخاص المألوفين لديه، ويربت عليهم ويقبلهم"}, {"id": "24", "text": "يبدي استجابة عند سماع اسمه بأن ينظر نحو من يناديه، أو يمد له ذراعيه كي يرفعه"}, {"id": "25", "text": "يضغط على اللعبة، أو يهزها لكى تحدث صوتاً على سبيل التقليد"}, {"id": "26", "text": "يتناول بيديه لعبة أو شيئاً ما"}, {"id": "27", "text": "يقدم اللعبة أو الأشياء إلى الشخص البالغ، من يده له"}, {"id": "28", "text": "يقلد حركات طفل آخر أثناء اللعب مثلما في لعبة سوسة فوق + الميه مثلاً)"}]}, {"category_name": "من سن 1-2 (1-2 years)", "questions": [{"id": "29", "text": "يقلد الأعمال البسيطة التي يقوم بها البالغون نفض الملابس، شد ملاءة الفراش"}, {"id": "30", "text": "يلعب مع طفل آخر ، بحيث يمارس كل منهما نشاطاً مستقلاً"}, {"id": "31", "text": "يشارك بدور في إحدى اللعبات، كدفع سيارة صغيرة، أو دحرجة كرة"}, {"id": "32", "text": "يتقبل غياب الوالدين بأن يستمر في أداء نشاطه، وقد يغضب وقتياً"}, {"id": "33", "text": "يستكشف البيئة المحيطة به استكشافاً فعلياً"}, {"id": "34", "text": "يشترك في الألعاب اليدوية مع شخص آخر يجذب الخيط أو يدير المقبض)"}, {"id": "35", "text": "يحتضن دمية أو لعبة لينة أو يحملها"}, {"id": "36", "text": "يكرر أفعالاً تثير الضحك ويجذب الانتباه"}, {"id": "37", "text": "يتناول كتاباً لشخص بالغ ليقرأ له، أو ليشاركه الفرجة عليه"}, {"id": "38", "text": "يجذب شخصاً آخر ليريه عملاً أو شيئاً ما"}, {"id": "39", "text": "يسحب يده ويقول \"لا ... لا\" إذا اقترب من شيء ممنوع عند تذكرته بذلك"}, {"id": "40", "text": "ينتظر حتى تلبي احتياجاته من الطعام وتغيير ملابسه عندما يكون جالساً على كرسي عال +، أو عند تهيئته للغيار)."}, {"id": "41", "text": "يلعب مع 2 أو 3 من أقرانه"}, {"id": "42", "text": "يتقاسم الأشياء أو الطعام مع طفل آخر عندما يطلب منه ذلك"}, {"id": "43", "text": "يحي أقرانه، والبالغين المألوفين لديه عند تذكرته بذلك"}]}, {"category_name": "السن من 2-3 (2-3 years)", "questions": [{"id": "44", "text": "يتعاون مع الوالدين عندما يطلبان منه شيئاً % 50من الوقت"}, {"id": "45", "text": "يستطيع احضار أو أخذ أشياء شخص من غرفة أخرى عند اعطائه تعليمات بذلك"}, {"id": "46", "text": "ينصت للموسيقى و القصص لمدة تتراوح من 5:10 دقائق"}, {"id": "47", "text": "يقول \" من فضلك\" و \"شكراً\" عند تذكرته بذلك"}, {"id": "48", "text": "يحاول مساعدة الوالدين في بعض الأشغال بأداء جزء من المهمة يمسك بالجاروف # المجرود"}, {"id": "49", "text": "يلعب لعبة تظاهر بسيط ارتداء الملابس مستخدماً في ذلك ملابس البالغين"}, {"id": "50", "text": "يختار عندما يطلب منه ذلك"}, {"id": "51", "text": "يبدي فهمه للمشاعر، وذلك بالنطق بالفاظ * باحب زعلان فرحان حاجة تضحك ... الخ #*"}]}, {"category_name": "السن من 3-4 (3-4 years)", "questions": [{"id": "52", "text": "يغني ويرقص عند سماع الموسيقى"}, {"id": "53", "text": "يتبع القواعد بتقليد أفعال الأطفال الآخرين"}, {"id": "54", "text": "يحي البالغين المألوفين له دون أن تتم تذكرته بذلك"}, {"id": "55", "text": "يتبع قواعد اللعبة في الألعاب الجماعية التي يقودها شخص بالغ"}, {"id": "56", "text": "يطلب الإذن عندما يستخدم لعبة يلعب بها أحد أقرانه"}, {"id": "57", "text": "يقول : \" من فضلك\" و \"شكراً\" عند تذكرته بذلك 50% من الوقت"}, {"id": "58", "text": "يرد على المكالمات التليفونية الخاصة بالبالغين، أو يتحدث لشخص مألوف لديه"}, {"id": "59", "text": "ينتظر دوره \" في أي نشاط\""}, {"id": "60", "text": "يتبع القواعد في الألعاب الجماعية التي يقودها أطفال أكبر منه"}, {"id": "61", "text": "يتعاون مع طالبات البالغين في % 50من الوقت"}, {"id": "62", "text": "يبقى في اطار المنطقة المحيطة بالمنزل. إذا سمحت ظروف منطقتك السكنية بذلك"}, {"id": "63", "text": "يلعب بالقرب من الأطفال الآخرين ويتكلم معهم أثناء قيامه بأداء نشاط خاص به"}]}, {"category_name": "من سن 4-5 (4-5 years)", "questions": [{"id": "64", "text": "يطلب المساعدة عندما تواجهه صعوبة ما داخل الحمام أو عند طلب مشروب"}, {"id": "65", "text": "يشارك في حديث البالغين"}, {"id": "66", "text": "يكرر الأهازيج، والأغاني، والرقصات للآخرين"}, {"id": "67", "text": "يودي وحده بعض الأعمال الخفيفة لمدة 20-30 دقيقة"}, {"id": "68", "text": "يعتذر دون تذكرته بذلك 75% من الوقت"}, {"id": "69", "text": "ينتظر دوره مع :98 أطفال آخرين"}, {"id": "70", "text": "يلعب مع :32 أطفال لمدة 20 دقيقة في نشاط يتطلب تعاوناً (مشروع أو لعبة)"}, {"id": "71", "text": "يلتزم بالسلوك المقبول اجتماعياً في مكان عام"}, {"id": "72", "text": "يطلب الإذن عند استخدام أشياء تخص الآخرين في 75% من الوقت"}]}, {"category_name": "من سن 5-6 (5-6 years)", "questions": [{"id": "73", "text": "يعبر عن مشاعره الشخصية كالغضب، والسعادة والحب"}, {"id": "74", "text": "يلعب مع :54 أطفال في نشاط يتطلب تعاوناً دون إشراف دائم"}, {"id": "75", "text": "يشرح قواعد اللعب أو النشاط للآخرين"}, {"id": "76", "text": "يقلد أدوار الأشخاص البالغين (مدرس أو طبيب)"}, {"id": "77", "text": "يشترك في الحديث أثناء لقائه مع الاسرة"}, {"id": "78", "text": "يتبع قواعد اللعب في الأحاجي اللفظية مثل لعبة عروستي) +"}, {"id": "79", "text": "يواسي أصدقائه في وقت الضيق"}, {"id": "80", "text": "يختار أصدقائه بنفسه"}, {"id": "81", "text": "يخطط ويبني باستخدام أدوات بسيطة أسطح منحنية، عتلات، روافع بكرات"}, {"id": "82", "text": "يعبر عما ينويه، وينفذ الأنشطة المستهدفة"}, {"id": "83", "text": "يمثل أجزاء من قصة سواء بنفسه أو باستخدام العرائس المسرحية"}]}]}, {"domain_name": "المجال اللغوى (Language Domain)", "age_categories": [{"category_name": "من صفر إلى 1 (0-1 year)", "questions": [{"id": "1", "text": "يعيد الصوت الصادر من الآخرين"}, {"id": "2", "text": "يعيد نفس المقطع مرتين أو ثلاث مثل ما، ما، ما"}, {"id": "3", "text": "يستجيب إلى الإشارات بإشارات"}, {"id": "4", "text": "ينفذ بعض التعليمات البسيطة التي تكون مصحوبة بإشارات"}, {"id": "5", "text": "يوقف النشاط لمدة دقائق عندما يقال له \"لأ\" % 75من الوقت"}, {"id": "6", "text": "يجيب أسئلة بسيطة بإجابة غير لغوية"}, {"id": "7", "text": "يربط مقطعين مختلفين خلال اللعب اللغو"}, {"id": "8", "text": "يقلد نغمات الآخرين"}, {"id": "9", "text": "يستعمل كلمة مفردة بمعنى لتسمية شيء أو شخص"}, {"id": "10", "text": "يتحدث كإجابة لكلام الشخص الآخر"}]}, {"category_name": "العمر 1 - 2 سنة (1-2 years)", "questions": [{"id": "11", "text": "يقول 5 كلمات مختلفة (ممكن استعمال نفس الكلمة للرمز الأشياء مختلفة"}, {"id": "12", "text": "يسأل عن المزيد (كمان)"}, {"id": "13", "text": "يقول انتهى اختفى) راح بح"}, {"id": "14", "text": "يتبع 3 تعليمات مختلفة لخطوة واحدة بدون استعمال الإشارات"}, {"id": "15", "text": "يعطي أو يوري عند الطلب منه"}, {"id": "16", "text": "يشير إلى 12 شيء مألوف لديه عندما يذكر"}, {"id": "17", "text": "يشير إلى 3 - صورة في كتاب عندما تذكر أسماؤهم"}, {"id": "18", "text": "يشير إلى 3 أجزاء من جسمه"}, {"id": "19", "text": "يقول اسمه أو اسم الدلع عندما يطلب منه"}, {"id": "20", "text": "يجيب سؤال ما هذا الشيء بإعطاء اسم ذلك الشيء"}, {"id": "21", "text": "يربط استعمال الكلمات والإشارات ليجعل رغباته معروفة"}, {"id": "22", "text": "يسمي 5 أشخاص آخرين من العائلة بالإضافة إلى الحيوانات الأليفة الموجودة في المنزل"}, {"id": "23", "text": "يسمي 4 العاب"}, {"id": "24", "text": "يصدر أصوات حيوانات أو يستعمل أصوات الحيوانات كأسماء للحيوانات مثل ها و هاو الكلب"}, {"id": "25", "text": "يسأل عن بعض الطعام المألوف عندما يراه مثل لبن بسكويت حلوى"}, {"id": "26", "text": "يسأل أسئلة وبذلك يقول الجملة أو الكلمة على صيغة سؤال"}, {"id": "27", "text": "يسمى 3 أجزاء من الجسم على عروسه أو شخص آخر"}, {"id": "28", "text": "يجيب أسئلة نعم أو لا بإجابة مثبتة أو منفية"}]}, {"category_name": "العمر 2 - 3 سنوات (2-3 years)", "questions": [{"id": "29", "text": "يربط الاسم أو الصفة والاسم في مقطع مكون من كلمتين (كرة - كرسي) (كرة كبيرة )"}, {"id": "30", "text": "يربط الاسم والفعل في مقطع من كلمتين (بابا راح)"}, {"id": "31", "text": "يستعمل الكلمة التي تعني احتياج الذهاب إلى الحمام"}, {"id": "32", "text": "يربط الاسم أو الفعل مع هنا وهناك في جملة قصيرة من كلمتين مثل \"هنا الكرسي\""}, {"id": "33", "text": "يربط كلمتين ليعبر عن الملكية مثل \"سيارة بابا\""}, {"id": "34", "text": "يستعمل لأ في الكلام"}, {"id": "35", "text": "يجيب سؤال ماذا يفعل؟ خلال نشاطاته العادية له وللأسرة"}, {"id": "36", "text": "يجيب أسئلة عن المكان أين مثال ذلك أين أمك"}, {"id": "37", "text": "يسمي أصوات مألوفة من البيئة مثل صوت القطة"}, {"id": "38", "text": "يعطي اكثر من شيء واحد عند سؤاله باستعمال صيغة الجمع مثل مكعبات"}, {"id": "39", "text": "يدل على نفسه باستعمال اسمه في الحديث"}, {"id": "40", "text": "يشير إلى صور لأشياء مألوفة موصوفة باستعمالها"}, {"id": "41", "text": "يرفع أصابعه ليقول عمره"}, {"id": "42", "text": "يخبر عن الجنس عندما يسأل ولد أو بنت"}, {"id": "43", "text": "ينفذ سلسلة من أمرين متقاربين خذ الكرسي وضعه في الزاوية"}, {"id": "44", "text": "يستعمل الفعل المضارع بطريقة صحيحة (انا اجري)"}, {"id": "45", "text": "يستعمل صيغة الجمع المذكر السالم المونث سيلرة - سيارات"}, {"id": "46", "text": "يسأل سؤال ما هذا اي ده او اي دي؟"}, {"id": "47", "text": "يتحكم بارتفاع الصوت 90% من الوقت"}, {"id": "48", "text": "يستعمل هذه وتلك في الحديث"}, {"id": "49", "text": "يقول أنا لي بدل اسمه"}, {"id": "50", "text": "يشير إلى أشياء ليست الشيء ليست كرة)"}, {"id": "51", "text": "يجيب أسئلة من بذكر اسم الشخص"}, {"id": "52", "text": "يستعمل أل التعريف أو النكرة في الحديث \" الكرة، كرة\""}, {"id": "53", "text": "يستعمل صيغة الملكية من الاسم \"لبابا\""}, {"id": "54", "text": "يستعمل بعض أسماء من المجموعات اللعب - الحيوانات - الطعام\""}, {"id": "55", "text": "يصف الأشياء إما مفتوحة أو مغلقة"}]}, {"category_name": "العمر 3 - 4 سنوات (3-4 years)", "questions": [{"id": "56", "text": "سوف يجلس ليستمتع لمدة 5 دقائق عندما تقرأ له قصة"}, {"id": "57", "text": "ينفذ سلسلة من أمرين غير متقاربين"}, {"id": "58", "text": "يقول الاسم كاملا عندما يطلب منه"}, {"id": "59", "text": "يجيب أسئلة بسيطة تبدأ بكيف كيف تصل إلى البقال)"}, {"id": "60", "text": "يستعمل صيغة الفعل الماضي"}, {"id": "61", "text": "يخبر عن التجربة الفورية"}, {"id": "62", "text": "يخبر عن كيفية استعمال أدوات معروفة"}, {"id": "63", "text": "يعبر عن الأشياء المقبلة باستعمال سوف سوف اذهب - سأعمل - أريد أن)"}, {"id": "64", "text": "يعيد ترتيب الكلمات بطريقة مناسبة لسؤال هل لي؟ - هل هو ؟)"}, {"id": "65", "text": "يستعمل بعض صيغ الجمع الشائعة (رجال - أقدام)"}, {"id": "66", "text": "يخبر عن حدثين في نفس ترتيب حدوثهما"}]}, {"category_name": "العمر 4 - 5 سنوات (4-5 years)", "questions": [{"id": "67", "text": "ينفذ سلسلة من 3 إرشادات"}, {"id": "68", "text": "يظهر فهم للجمل المبنية للمجهول الولد أكل التفاحة أكلت التفاحة)"}, {"id": "69", "text": "يستطيع أن يجد زوج من الأدوات الصور عند الطلب"}, {"id": "70", "text": "يستعمل \"أستطيع\" و \"ارغب\" في الكلام"}, {"id": "71", "text": "يستعمل جمل مربوطة \"أنا ضربت الكرة وطارت إلى الشارع\""}, {"id": "72", "text": "يستطيع أن يجد أعلى و اسفل أشياء عند الطلب"}, {"id": "73", "text": "يستعمل النفي لا أريد، لا أستطيع، لن افعل"}, {"id": "74", "text": "يستطيع أن يشير إلى الأخطاء السخيفة في الصورة"}, {"id": "75", "text": "يستعمل كلمات أخ، أخت، جد، جدة"}, {"id": "76", "text": "يقول الكلمة النهائية في التناظر العكسي"}, {"id": "77", "text": "يخبر قصة مألوفة بدون استخدام صور للتلميحات"}, {"id": "78", "text": "يسمي الصورة التي لا تنتمي إلى فئة معينة"}, {"id": "79", "text": "يخبر أن كانت الكلمتين على نفس الوزن والنغمة أم لا"}, {"id": "80", "text": "يستعمل جمل مركبة هي تريد أن تحضر لأن ........"}, {"id": "81", "text": "يستطيع أن يخبر إذا كان الصوت عاليا أو خافتا"}]}, {"category_name": "العمر 5 - 6 سنوات (5-6 years)", "questions": [{"id": "82", "text": "يستطيع الإشارة إلى بعض، كثير، عديد من"}, {"id": "83", "text": "يخبر العنوان"}, {"id": "84", "text": "يقول رقم التليفون"}, {"id": "85", "text": "يستطيع الإشارة إلى أكثر، اقل، قليل"}, {"id": "86", "text": "يقول نكت بسيطة"}, {"id": "87", "text": "يخبر عن التجارب اليومية"}, {"id": "88", "text": "يصف الموقع أو الحركة من ناحية البعد والقرب والاتجاه وفوق"}, {"id": "89", "text": "يجيب أسئلة لماذا بتفسير"}, {"id": "90", "text": "يضع من 3 - 5 أجزاء متسلسلة معا من قصة ويقولها"}, {"id": "91", "text": "يوضع الكلمات"}, {"id": "92", "text": "يستطيع أن يقول عكس"}, {"id": "93", "text": "يجيب أسئلة ماذا يحدث إذا سقطت البيضة؟)"}, {"id": "94", "text": "يستعمل كلمة أمس وغدا بمعنى"}, {"id": "95", "text": "يسأل عن معنى كلمات جديدة أو غير مألوفة"}]}]}, {"domain_name": "الرعاية الذاتية (Self-Care)", "age_categories": [{"category_name": "من صفر إلى 1 (0-1 year)", "questions": [{"id": "1", "text": "يمص السوائل ويبتلع"}, {"id": "2", "text": "يأكل الأطعمة شبه السائلة، كأطعمة الأطفال المصنوعة من الحبوب مثل السيريلاك"}, {"id": "3", "text": "يمد يديه إلى زجاجة الرضاعة"}, {"id": "4", "text": "يأكل الأطعمة المصفاة التي يطعمه بها أحد والديه"}, {"id": "5", "text": "يمسك بالزجاجة بدون مساعدة أثناء الرضاعة"}, {"id": "6", "text": "يوجه الزجاجة (أو الثدي) إلى فمه، أو يدفعهم بعيداً عنه"}, {"id": "7", "text": "يأكل الطعام المهروس الذي يطعمه به أحد والديه"}, {"id": "8", "text": "يشرب من الكوب الذي يمسكه له أحد والديه"}, {"id": "9", "text": "يأكل أطعمة نصف صلبة يطعمه بها أحد والديه"}, {"id": "10", "text": "يطعم نفسه باستخدام أصابعه"}, {"id": "11", "text": "يمسك الكوب بيديه الاثنتين ويشرب منه"}, {"id": "12", "text": "يأخذ ملعقة مليئة بالطعام لفمه بمساعدة"}]}, {"category_name": "من 1 إلى 2 (1-2 years)", "questions": [{"id": "13", "text": "يفرد ذراعيه وساقيه أثناء قيام أحد بالباسه"}, {"id": "14", "text": "يأكل الوجبات العادية بالمعلقة معتمدا علي نفسه"}, {"id": "15", "text": "يمسك ويشرب من كوب باستخدام يد واحده"}, {"id": "16", "text": "يضع يديه في الماء ثم يربت باليدين المبللتين علي وجهه علي سبيل التقليد"}, {"id": "17", "text": "جلس على القصرية أو على المرحاض الخاص بالأطفال لمدة خمس دقائق"}, {"id": "18", "text": "يضع القبعة على رأسه ويخلعها"}, {"id": "19", "text": "يخلع الجوارب أو يشدها من طرف القدم"}, {"id": "20", "text": "يدفع ذراعيه داخل الأكمام وساقيه داخل البنطلون"}, {"id": "21", "text": "يخلع الحذاء عندما تكون الأربطة مفكوكة وموسعة"}, {"id": "22", "text": "يخلع القميص عندما يمون مفكوكاً"}, {"id": "23", "text": "يخلع البنطلون عندما يكون مفكوكاً"}, {"id": "24", "text": "يقفل ويفتح سوستة كبيرة كسوستة السويتر (+)، لكنه لا يركب طرفيها في بعضهما إذا لزم ذلك"}, {"id": "25", "text": "يستخدم الكلمات والايماءات للدلالة على الرغبة في الذهاب إلى دورة المياه"}]}, {"category_name": "من سن 2-3 (2-3 years)", "questions": [{"id": "26", "text": "يطعم نفسه مستخدما الملعقة و الكوب مع تناثر بعض الاطعمة"}, {"id": "27", "text": "يأخذ المنشفة من أحد والديه ويمسح يديه ووجهه"}, {"id": "28", "text": "يستخدم الشفاطة (الشاليموه في شفط المشروب من الكوب أو الفنجال"}, {"id": "29", "text": "يغرف بالشوكة يستخدم الشوكة كالملعقة)"}, {"id": "30", "text": "يمضغ ويبلع المواد الصالحة للأكل فقط"}, {"id": "31", "text": "عندما تعطي له منشفة، يجفف يديه بدون مساعدة"}, {"id": "32", "text": "يطلب الذهاب إلى الحمام، حتى وإن فات الأوان وتبول على نفسه"}, {"id": "33", "text": "يستطيع التحكم في إيقاف وبالته تسرب السوائل خارج الفم"}, {"id": "34", "text": "يتبول ويتبرز في القصرية # النونية #ثلاث مرات في الأسبوع عندما يوضع عليها"}, {"id": "35", "text": "يلبس الحذاء"}, {"id": "36", "text": "يغسل أسنانه بالفرشاة على سبيل التقليد"}, {"id": "37", "text": "يخلع الملابس البسيطة المفكوكة"}, {"id": "38", "text": "يستخدم المرحاض للتبرز. اسمح له بالخطأ في هذه العملية مرة في الاسبوع (أثناء النهار)"}, {"id": "39", "text": "يملأ كوباً من الحنفية ليشرب دون مساعدة عند تزويده بدرجات سلم + أو بمقعد منخفض"}, {"id": "40", "text": "يغسل يديه ووجهه بالصابون عندما يضبط له أحد البالغين الحنفية من ناحية الحرارة وكمية المياه)"}, {"id": "41", "text": "يطلب الذهاب إلى دورة المياه أثناء النهار في الوقت المناسب لتجنب حدوث خطأ"}, {"id": "42", "text": "يضع القميص على خطاف شماعة في مستوى طوله"}, {"id": "43", "text": "لا يتبول على نفسه أثناء النوم"}, {"id": "44", "text": "يتفادى المخاطر مثل الأركان الحادة من الموبيليا أو السلالم التي بدون درابزين"}, {"id": "45", "text": "يستخدم فوطة السفرة عندما يذكره أحد بذلك"}, {"id": "46", "text": "يغرز الشوكة في الطعام ويوصلها لفمه"}, {"id": "47", "text": "يصب ماء في دورق * صغير # (سعة ربع لتر) في كوب بدون مساعدة الآخرين"}, {"id": "48", "text": "يفك كبسون ملابسه"}, {"id": "49", "text": "يغسل ذراعيه وساقيه بنفسه أثناء الاستحمام"}, {"id": "50", "text": "يلبس الجوارب"}, {"id": "51", "text": "يلبس المعطف السترة، والقميص"}, {"id": "52", "text": "يعرف الجهة الأمامية للملابس"}]}, {"category_name": "من سن 3-4 (3-4 years)", "questions": [{"id": "53", "text": "يطعم نفسه وجبة كاملة"}, {"id": "54", "text": "يرتدي ملابسه بمفرده، ولكن يحتاج للمساعدة في لبس الـ تي شيرت وتزرير الأزرار، أو إغلاق الكبسون، أو غلق السوستة ... الخ"}, {"id": "55", "text": "يمسح أنفه عندما يذكره أحد"}, {"id": "56", "text": "يستيقظ دون أن يتبول على نفسه يومين خلال الأسبوع"}, {"id": "57", "text": "يتبول الذكور في المرحاض واقفين"}, {"id": "58", "text": "يبادر بارتداء ملابسه وخلعها، ويكمل الارتداء والخلع، ماعدا تثبيت الأزرار والسوست، وذلك بنسبة 75% من الوقت"}, {"id": "59", "text": "يقفل الكبسون أو الكبش في الملابس"}, {"id": "60", "text": "يتمخط عندما يذكره أحد بذلك"}, {"id": "61", "text": "يتفادى الأخطار الشائعة مثل الزجاج المكسور"}, {"id": "62", "text": "يضع الرداء على الشماعة، ثم يضعها على الحامل الذي يكون في مستوى يديه عند ارشاده لذلك"}, {"id": "63", "text": "يغسل أسنانه بالفرشاة عندما يوجهه أحد لفظياً"}, {"id": "64", "text": "يفك الأزرار الكبيرة لسترة موضوعة على المنضدة، أو لقطعة قماش مزررة موضوعة - حول لوح خشب لوحة تعليم الأزرار) +"}, {"id": "65", "text": "يزرر الأزرار الكبيرة لسترة موضوعة على المنضدة، أو لقطعة قماش مزررة موضوعة"}, {"id": "66", "text": "ينظف ما يتناثر على المائدة باحضار الفوطة واستخدامها"}, {"id": "67", "text": "يتفادى السموم وكل المواد الضارة"}, {"id": "68", "text": "يفك أزرار ملابسه"}, {"id": "69", "text": "يزرر ملابسه"}, {"id": "70", "text": "يخلي المائدة من الأدوات المستخدمة في الأكل"}, {"id": "71", "text": "يركب طرفي سوستة السويتر معاً يضع دراسة السوستة في السقاطة +)"}, {"id": "72", "text": "يغسل الوجه واليدين"}, {"id": "73", "text": "يستخدم أدوات الأكل الملائمة لنوع الطعام"}, {"id": "74", "text": "يستيقظ من نومه أثناء الليل للذهاب إلى المرحاض، أولا يتبول على نفسه أثناء النوم"}, {"id": "75", "text": "يمسح أنفه ويتمخط في 75% من الوقت عند اللزوم دون أن يذكره أحد"}, {"id": "76", "text": "يستحم فيما عدا ظهره وعنقه وأذنيه"}, {"id": "77", "text": "يستخدم السكين لفرد الأطعمة اللينة على الخبز المحمص"}, {"id": "78", "text": "يربط ويفك حزام الرداء أو البنطلون أو رباط الحذاء المثبت بالأبزيم"}, {"id": "79", "text": "يرتدي ملابسه بالكامل بمفرده، بما في ذلك الأزرار الأمامية وخلافه، ماعدا الأربطة"}, {"id": "80", "text": "يخدم نفسه أثناء الطعام بينما يمسك أحد الأبوين بطبق التقديم"}]}, {"category_name": "4-5 years (inferred)", "questions": [{"id": "81", "text": "يساعد في إعداد المائدة بوضع الأطباق والفوط والأدوات في أماكنها الصحيحة بمساعدة تلميحات لفظية"}, {"id": "82", "text": "يغسل أسنانه بالفرشاة"}, {"id": "83", "text": "يذهب إلى دورة المياه في الوقت المناسب ويخلع ملابسه، وينظف نفسه، ويشد السيفون، ويرتدي ملابسه مرة أخرى بدون مساعدة من أحد"}, {"id": "84", "text": "يمشط الشعر الطويل بالمشط أو الفرشاة"}, {"id": "85", "text": "يعلق الملابس على الشماعة"}, {"id": "86", "text": "يتجول في المنطقة المجاورة لمنزله دون إشراف دائم"}, {"id": "87", "text": "يدكك رباط الحذاء"}, {"id": "88", "text": "يربط رباط الحذاء"}, {"id": "89", "text": "يكون مسئولا عن عمل منزلى مرة فى الاسبوع و يعمله عندما يطلب منه ذلك"}, {"id": "90", "text": "يختار الملابس الملائمة للطقس والمناسبة"}, {"id": "91", "text": "يقف على حافة الرصيف، وينظر في الاتجاهين، ويعبر الشارع دون تذكرته بذلك"}]}, {"category_name": "5-6 years (inferred)", "questions": [{"id": "92", "text": "يخدم نفسه على المائدة، ويمرر طبق التقديم للأخرين"}, {"id": "93", "text": "يجهز أكله مصنوعة من الحبوب مثل الكورن فليكس + على البارد"}, {"id": "94", "text": "يكون مسئولاً عن عمل يعمله يومياً في المنزل، مثل تحضير المائدة، أو إخراج القمامة"}, {"id": "95", "text": "يضبط درجة حرارة الماء للحمام أو لأخذ دش"}, {"id": "96", "text": "يجهز سندوتشاته"}, {"id": "97", "text": "يمشي للمدرسة أو الملعب أو المحل القريب لمنزله بمفرده"}, {"id": "98", "text": "يقطع الأطعمة اللينة بالسكين، مثل الكفتة، الموز، والبطاطا الحلوة المشوية في الفرن"}, {"id": "99", "text": "يستطيع الوصول إلى دورة المياه المناسبة لجنسه في الأماكن العامة"}, {"id": "100", "text": "يفتح شيبسي أو ما يماثله"}, {"id": "101", "text": "يلتقط صينية تقديم المشروبات، ويحملها، ويضعها"}, {"id": "102", "text": "يقفل أربطة قلنسوة المعطف الكابيشون أو الزونط) +"}, {"id": "103", "text": "يربط حزام مقعده في السيارة"}]}]}, {"domain_name": "المجال الادراكي (المعرفي) (Cognitive Domain)", "age_categories": [{"category_name": "من صفر إلى 1 (0-1 year)", "questions": [{"id": "1", "text": "يزيح من على وجهه قطعة قماش تحجب عنه الرؤية"}, {"id": "2", "text": "يبحث ببصره عن شيء أزيح من أمام بصره مباشرة"}, {"id": "3", "text": "ينقل شيئاً من وعاء مفتوح بادخال يده في الوعاء"}, {"id": "4", "text": "يضع داخل وعاء على سبيل التقليد"}, {"id": "5", "text": "يضع شيئاً داخل وعاء بناء على أمر لفظي"}, {"id": "6", "text": "يهز اللعبة التي تحدث صوتاً والمربوطة بخيط"}, {"id": "7", "text": "يضع ثلاثة أشياء في وعاء ثم يفرغه منها"}, {"id": "8", "text": "ينقل شيئاً من يد لأخرى ليتمكن من التقاط شيء آخر"}, {"id": "9", "text": "يسقط لعبة ما ثم يلتقطها"}, {"id": "10", "text": "يعثر على شيء مخبأ تحت وعاء"}, {"id": "11", "text": "يدفع بثلاثة مكعبات مرتبة وراء بعضها على هيئة قطار"}, {"id": "12", "text": "يرفع دائرة من لوحة الأشكال الهندسية"}, {"id": "13", "text": "يضع وتدا دائرياً في مكانه في لوحة الأشكال عندما يطلب منه ذلك"}, {"id": "14", "text": "يؤدي حركات بسيطة عندما يطلب منه ذلك"}]}, {"category_name": "السن 1-2 (1-2 years)", "questions": [{"id": "15", "text": "يقوم بمفرده بأخذ ستة أشياء من وعاء واحد تلو الآخر"}, {"id": "16", "text": "يشير إلى جزء من أجزاء جسمه كالأنف"}, {"id": "17", "text": "يرص ثلاث مكعبات فوق بعضهما عندما يطلب منه ذلك"}, {"id": "18", "text": "يضاهي بين الأشياء المتشابهة"}, {"id": "19", "text": "يشخبط علي الورق"}, {"id": "20", "text": "يشير إلى نفسه عندما يسأله أحد عن اسمه بقوله : أين فلان ؟ فين فلان"}, {"id": "21", "text": "يضع خمسة أوتاد دائرية في اللوحة الخاصة بع عندما يطلب منه ذلك"}, {"id": "22", "text": "يضاهي الأشياء بصورها"}, {"id": "23", "text": "يشير إلى الصورة إلى عند ذكر اسم ما تصوره"}, {"id": "24", "text": "يقلب من 2-3 صفحات من كتاب في المرة الواحدة ليجد صورة يذكر له اسمها"}]}, {"category_name": "من سن 2-3 (2-3 years)", "questions": [{"id": "25", "text": "يجد كتاباً محدداً عندما يطلب منه ذلك"}, {"id": "26", "text": "يضع 3 قطع ليكمل لوحة الأشكال المكونة من 3 قطع"}, {"id": "27", "text": "يذكر أسماء اربعه من الصور المعروفة"}, {"id": "28", "text": "يرسم خصا رأسيا على سبيل التقليد"}, {"id": "29", "text": "يرسم خطا افقياً على سبيل التقليد"}, {"id": "30", "text": "ينسخ رسم دائرة"}, {"id": "31", "text": "يضاهي بين الملامس"}, {"id": "32", "text": "يشير إلى الصغير والكبير عندما يطلب منه ذلك"}, {"id": "33", "text": "يرسم علامة + على سبيل المثال"}, {"id": "34", "text": "يضاهي بين 3 ألوان"}, {"id": "35", "text": "يضع الأشياء في، وعلى، وتحت أشياء أخرى عندما يطلب منه ذلك"}, {"id": "36", "text": "يذكر أسماء الأشياء التي تصدر أصواتاً"}, {"id": "37", "text": "يقوم بتركيب لعبة متداخلة مكونة + من 4 قطع"}, {"id": "38", "text": "يسمي الأفعال أو الأحداث التي تعبر عن الصور باسمها الصحيح"}, {"id": "39", "text": "يضاهي شكلاً هندسياً مع صورة له"}, {"id": "40", "text": "يرص 5 حلقات أو أكثر فوق بعضهم في وتد حسب ترتيب حجمها"}]}, {"category_name": "من سن 3-4 (3-4 years)", "questions": [{"id": "41", "text": "يذكر أسماء الأشياء الكبيرة والصغيرة"}, {"id": "42", "text": "يشير إلى عشرة أجزاء من الجسم عندما يطلب منه ذلك لفظياً"}, {"id": "43", "text": "يشير إلى الولد والبنت عندما يطلب منه ذلك لفظياً"}, {"id": "44", "text": "يحدد ما إذا كان شيء ما خفيفاً أم ثقيلاً"}, {"id": "45", "text": "يجمع جزئي الشكل لتكوين الشكل الكامل"}, {"id": "46", "text": "يحكي ما يقع من أحداث مقبلة في قصة بسيطة مكررة"}, {"id": "47", "text": "يكرر العاب الأصابع بالكلمات والأفعال"}, {"id": "48", "text": "يوزع شيئا واحدا لكل مفرده ) ثلاثة أشياء أخرى أو أكثر)"}, {"id": "49", "text": "يشير إلى الأشياء الطويلة والقصيرة"}, {"id": "50", "text": "يحدد أي الأشياء تتوافق معاً وتنتمي لبعضها"}, {"id": "51", "text": "يعد حتى رقم 3 على سبيل التقليد"}, {"id": "52", "text": "يرتب أشياء في مجموعات"}, {"id": "53", "text": "يرسم علامة v على سبيل التقليد"}, {"id": "54", "text": "يرسم خطاً قطرياً يصل ما بين زاويتين متقابلتين لورقة مربعة طول ضلعها 10 سم"}, {"id": "55", "text": "يعد حتى 10 أشياء على سبيل التقليد"}, {"id": "56", "text": "يبنى جسراً مكوناً من 3 مكعبات على سبيل التقليد"}, {"id": "57", "text": "يضاهي بين تسلسل أو نمط مكون من مكعبات أو خرز"}, {"id": "58", "text": "ينسخ سلسلة من علامات v المتشابكة ۷۷۷۷۷۷۷۷ نقلاً عن نسخة أمامه"}, {"id": "59", "text": "يضيف الساق أو الذراع أو كليهما إلى نموذج غير مكتمل أو صورة غير مكتملة لرجل"}, {"id": "60", "text": "يقوم بتجميع لعبة لغز الصورة (بازل) المكونة من 6 أجزاء بدون محاولة وخطاً"}, {"id": "61", "text": "يحدد الأشياء المتماثلة والمختلفة عن طريق القول (دي زي دي"}, {"id": "62", "text": "يرسم مربعاً على سبيل التقليد"}, {"id": "63", "text": "يذكر اسما 3 الوان عندما يطلب منه ذلك"}, {"id": "64", "text": "يذكر أسماء 3 أشكال المربع ، والمثلث ، والدائرة ."}]}, {"category_name": "من سن 4-5 (4-5 years)", "questions": [{"id": "65", "text": "يلتقط عدداً من الأشياء عندما يطلب منه ذلك (1-5)"}, {"id": "66", "text": "يذكر أسماء خمسة اشياء من ملامسها"}, {"id": "67", "text": "ينسخ رسم مثلث عندما يطلب منه ذلك"}, {"id": "68", "text": "يتذكر 4 أشياء شاهدها في صورة ما"}, {"id": "69", "text": "يذكر اسم الوقت المرتبط بنشاط معين خلال اليوم"}, {"id": "70", "text": "يردد الأهازيج ( الاناشيد المألوفة"}, {"id": "71", "text": "يحدد ما إذا كان الشيء خفيفاً أم ثقيلاً فرق الوزن أقل من"}, {"id": "72", "text": "يحدد اسم الشيء الناقص عند استبعاد شيء من مجموعة مكونة من 3 أشياء"}, {"id": "73", "text": "يذكر أسماء ثمانية الوان"}, {"id": "74", "text": "يتعرف على العملات الفكة المختلفة من فئة نصف جنية () 50قروش)، جنية ()100 قروش)، خمسة جنية () 5جنيها)"}, {"id": "75", "text": "يضاهي بين الرموز المتشابهة (حروف أو أرقام)"}, {"id": "76", "text": "يقوم بذكر لون الأشياء التي يُذكر له اسمها"}, {"id": "77", "text": "يعيد ذكر خمسة حقائق رئيسية من قصة سمعها ثلاث مرات"}, {"id": "78", "text": "يرسم صورة رجل الرأس الجذع الأطراف الأربعة"}, {"id": "79", "text": "يغني خمس سطور من أغنية"}, {"id": "80", "text": "يبني هرماً باستخدام مكعبات على سبيل التقليد"}, {"id": "81", "text": "يحدد الطويل والقصير"}, {"id": "82", "text": "يضع الأشياء خلف، وبجوار ، وبالقرب من أشياء أخرى"}, {"id": "83", "text": "يضاهي بين مجموعات مساوية لنموذج أمامه ( من :101 أشياء)"}, {"id": "84", "text": "يذكر اسم الجزء الناقص من صورة شيء ما أو ما يشير إليه"}, {"id": "85", "text": "يعد من الذاكرة من :201"}, {"id": "86", "text": "ذكر أسماء المواضع : الأول، والأوسط، والأخير"}]}, {"category_name": "من سن 5-6 (5-6 years)", "questions": [{"id": "87", "text": "يعد 20 شيئاً ويذكر العدد"}, {"id": "88", "text": "يذكر أسماء عشرة أرقام مكتوبة"}, {"id": "89", "text": "يذكر اسم اليمين واليسار على جسمه"}, {"id": "90", "text": "يقول الحروف الأبجدية بالترتيب"}, {"id": "91", "text": "يكتب اسمه الأول بحروف النسخ المشبكة على الخط مضبوطاً"}, {"id": "92", "text": "يذكر اسم خمسة من الحروف الأبجدية المكتوبة"}, {"id": "93", "text": "يرتب أشياء بتسلسل الطول والعرض"}, {"id": "94", "text": "يسمي الاحرف الابجديه المكتوبه امامه"}, {"id": "95", "text": "يرتب الأرقام من 1-10 في التسلسل الصحيح لها"}, {"id": "96", "text": "يذكر أسماء ترتيب الأشياء، الأول، الثاني، الثالث"}, {"id": "97", "text": "يشير إلى أرقام مكتوبة تذكر له أسماؤها من 1-25"}, {"id": "98", "text": "ينسخ رسماً بشكل المعين (سمبوسك)"}, {"id": "99", "text": "يكمل حل ألعاب المتاهات البسيطة"}, {"id": "100", "text": "يذكر أسماء أيام الأسبوع بالترتيب"}, {"id": "101", "text": "يجمع ويطرح الأعداد حتى 3 وحدات"}, {"id": "102", "text": "ذكر تاريخ ميلاده باليوم و الشهر"}, {"id": "103", "text": "يقرأ عشر كلمات مطبوعة دون أن يتهجى الكلمة"}, {"id": "104", "text": "يتوقع ما سوف يحدث بعد ذلك"}, {"id": "105", "text": "يشير إلى نصف الشيء أو الشيء الكامل"}, {"id": "106", "text": "يعد من الذاكرة من :1001"}]}]}, {"domain_name": "الجانب الحركي (Motor Domain)", "age_categories": [{"category_name": "من صفر إلى 1 (0-1 year)", "questions": [{"id": "1", "text": "يمد ذراعيه لأشياء موجودة على بعد 15-22 سم"}, {"id": "2", "text": "يكبش بقبضته شيئاً ممسوكاً على بعد 8 سم أمامه"}, {"id": "3", "text": "يمد ذراعيه ويكبش بقبضته شيئاً موجوداً أمامه"}, {"id": "4", "text": "يمد ذراعه نحو الشيء المفضل لديه"}, {"id": "5", "text": "يضع شيئاً في فمه"}, {"id": "6", "text": "يحافظ على رأسه وصدره منتصبين بالاستناد على ذراعيه بينما يكون راقداً على بطنه"}, {"id": "7", "text": "يحافظ على رأسه وصدره منتصبين بالاعتماد على ذراع واحدة"}, {"id": "8", "text": "يجس الشيء ويستكشفه بواسطة فمه"}, {"id": "9", "text": "ينقلب بجسمه من وضع الرقاد على البطن إلى وضع الرقاد على جنبه ويحافظ على ذلك الوضع، وذلك بنسبة 50 % من الوقت"}, {"id": "10", "text": "ينقلب بجسمه من وضع الاستلقاء على البطن إلى وضع الاستلقاء على ظهره"}, {"id": "11", "text": "يتحرك إلى الأمام زحفاً على بطنه لمسافة تساوي طول جسمه"}, {"id": "12", "text": "ينقلب مغيراً وضع جسمه من الاستلقاء على ظهره إلى الاستلقاء على جانبه"}, {"id": "13", "text": "ينقلب مغيراً وضع جسمه من الاستلقاء على ظهره إلى الاستلقاء على بطنه"}, {"id": "14", "text": "يجذب نفسه إلى وضع الجلوس حينما يمسك بأصابع شخص بالغ"}, {"id": "15", "text": "يدير رأسه بحرية عندما يكون جسمه مسنوداً"}, {"id": "16", "text": "يحافظ على وضع الجلوس لمدة دقيقتين"}, {"id": "17", "text": "يضع الشيء الذي في يده عن قصد لكي يمد يده إلى شيء آخر"}, {"id": "18", "text": "يلتقط شيئاً ويسقطه متعمداً"}, {"id": "19", "text": "يقف وهو مسنود بأقصى قدر ممكن"}, {"id": "20", "text": "يتنطط وهو في وضع الوقوف عندما يكون مسنوداً"}, {"id": "21", "text": "يزحف لمسافة مساوية لطول جسمه ليحصل على شيء"}, {"id": "22", "text": "يجلس مستنداً على يديه"}, {"id": "23", "text": "يستدير من وضع الجلوس إلى وضع الحبو على يديه وركبتيه"}, {"id": "24", "text": "يتحرك من وضع الرقاد على البطن إلى وضع الجلوس"}, {"id": "25", "text": "يجلس دون الاستناد إلى يديه"}, {"id": "26", "text": "يلقي بالأشياء بشكل عشوائي"}, {"id": "27", "text": "يتأرجح إلى الخلف وإلى الأمام على يديه وركبتيه"}, {"id": "28", "text": "ينقل شيئاً من احدى يديه إلى الأخرى وهو في وضع الجلوس"}, {"id": "29", "text": "يبقى مكعبين طول ضلع منهما 2 سم في يد واحدة"}, {"id": "30", "text": "يجذب نفسه إلى وضع الركوع على ركبتيه"}, {"id": "31", "text": "يجذب نفسه إلى وضع الوقوف"}, {"id": "32", "text": "يلتقط شيئاً بأن يقبضه يمسكه بالابهام والسبابة مثل الملقاط"}, {"id": "33", "text": "يحبو"}, {"id": "34", "text": "يمد يد واحدة وهو في وضع الحبو"}, {"id": "35", "text": "يقف وهو مسنود بأقل قدر ممكن"}, {"id": "36", "text": "يلحس الطعام من حول فمه"}, {"id": "37", "text": "يقف وحده لمدة دقيقة واحدة"}, {"id": "38", "text": "يقلب وعاء ليأخذ شيئاً"}, {"id": "39", "text": "يقوم بتقليب عدة صفحات من كتاب في المرة الواحدة"}, {"id": "40", "text": "يغرف + بالملعقة أو الجاروف"}, {"id": "41", "text": "يضع أشياء صغيرة في وعاء"}, {"id": "42", "text": "يهبط بجسمه من وضع الوقوف إلى وضع الجلوس"}, {"id": "43", "text": "يصفق بيديه"}, {"id": "44", "text": "يمشي بأقل قدر من المساعدة"}, {"id": "45", "text": "يخطو بضع خطوات بدون مساعدة"}]}, {"category_name": "السن من 1-2 (1-2 years)", "questions": [{"id": "46", "text": "يصعد السلالم حبواً"}, {"id": "47", "text": "يتحرك من وضع الجلوس إلى وضع الوقوف"}, {"id": "48", "text": "يدحرج الكرة على سبيل التقليد"}, {"id": "49", "text": "يتسلق صاعداً إلى كرسي شخص بالغ، ويستدير، ويجلس عليه"}, {"id": "50", "text": "يضع 4 حلقات في وتد"}, {"id": "51", "text": "يخلع وتداً مقاسه 2 سم من لوحة الأشكال الخاصة به"}, {"id": "52", "text": "يضع وتداً 2 سم في لوحة الأشكال الخاصة به"}, {"id": "53", "text": "يبني برجاً من ثلاثة مكعبات"}, {"id": "54", "text": "يضع علامات مستخدماً قلماً أو أصبع الوان شمع"}, {"id": "55", "text": "يمشي معتمداً على نفسه"}, {"id": "56", "text": "يحبو نازلاً السلم مبتدئاً بقدميه أولاً"}, {"id": "57", "text": "يجلس نفسه على كرسي صغير"}, {"id": "58", "text": "يقرفص ثم يعود إلى وضع الوقوف"}, {"id": "59", "text": "يدفع اللعب ويجذبها أثناء مشيه"}, {"id": "60", "text": "يستخدم الكرسي الهزاز أو الحصان الهزاز"}, {"id": "61", "text": "يصعد السلم بمساعدة"}, {"id": "62", "text": "ينحني من عند الوسط ليلتقط الأشياء دون أن يقع"}, {"id": "63", "text": "يقلد الحركة الدائرية"}]}, {"category_name": "السن من 2-3 (2-3 years)", "questions": [{"id": "64", "text": "يلضم أربع خرزات كبيرة خلال دقيقتين"}, {"id": "65", "text": "يدير الأكرة العادية أو المقبض الروي أو ما شابه ذلك"}, {"id": "66", "text": "يثب في نفس الموقع بقدميه الاثنتين"}, {"id": "67", "text": "يمشي بظهره للخلف"}, {"id": "68", "text": "ينزل السلم بمساعدة"}, {"id": "69", "text": "يقذف كرة لشخص بالغ يبعد عنه بمسافة 150 سم دون أن يتحرك هذا الشخص"}, {"id": "70", "text": "يبني برجاً مكوناً من 5-6 مكعبات"}, {"id": "71", "text": "يقلب الصفحات صفحة واحدة في المرة"}, {"id": "72", "text": "يفك غلاف الأشياء الصغيرة"}, {"id": "73", "text": "يثني الورقة نصفين على سبيل التقليد"}, {"id": "74", "text": "يفصل بين أجزاء لعبة مكونة من أجزاء متداخلة + ثم يركبها ثانية"}, {"id": "75", "text": "يفك لعبة ذات أجزاء يتم تركيبها عن طريق القلاووظ +"}, {"id": "76", "text": "يركل (* يشوط #*) كرة كبيرة ثابتة"}, {"id": "77", "text": "يكور كرات من الصلصال"}, {"id": "78", "text": "يمسك بقلم بين السبابة والابهام ويسنده بالإصبع الوسطى"}, {"id": "79", "text": "يتدحرج # يتشقلب #* للأمام بمساعدة"}]}, {"category_name": "السن من 3-4 (3-4 years)", "questions": [{"id": "80", "text": "يدق خمسة أوتاد من كل خمسة"}, {"id": "81", "text": "يجمع بازل مكون من 3 قطع أو يضع 3 أشكال في لوحه الأشكال"}, {"id": "82", "text": "يقصص أطراف ورقة بالمقص"}, {"id": "83", "text": "يثب من ارتفاع 20 سم"}, {"id": "84", "text": "يركل #يشوط # كرة كبيرة عند دحرجتها له"}, {"id": "85", "text": "يمشي على أطراف أصابعه"}, {"id": "86", "text": "يجري لمسافة 10 خطوات مع تحريك ذارعيه حركة متآزرة ومتبادلة"}, {"id": "87", "text": "يقود دراجة ذات ثلاث عجلات مستخدماً البدال لمسافة 150 سم"}, {"id": "88", "text": "يتأرجح على الأرجوحة بعد بداية هزها"}, {"id": "89", "text": "يتسلق زحليقة ارتفاعها 120-180 سم ويتزحلق عليها"}, {"id": "90", "text": "يتدحرج # يتشقلب # للأمام"}, {"id": "91", "text": "يصعد السلم مع تبديل قدميه"}, {"id": "92", "text": "يمشي بخطوات منتظمة"}, {"id": "93", "text": "يلقف * يشقط * الكرة بيديه الاثنتين"}, {"id": "94", "text": "يحدد بالقلم حول قالب أو مسطرة استنسل"}, {"id": "95", "text": "يقص على خط مستقيم طوله 20 سم دون الانحراف أكثر من 3 مم بالمقص"}]}, {"category_name": "السن من 4-5 (4-5 years)", "questions": [{"id": "96", "text": "يقف على قدم واحدة بدون مساعدة لمدة 4-8 ثوان"}, {"id": "97", "text": "يجري مع تغيير الاتجاه"}, {"id": "98", "text": "يمشي على عارضة التوازن"}, {"id": "99", "text": "يقفز إلى الأمام 10 مرات دون أن يسقط"}, {"id": "100", "text": "يقفز فوق حبل يرتفع عن الأرض بمسافة 5 سم"}, {"id": "101", "text": "يقفز للحلف 6 مرات"}, {"id": "102", "text": "ينطط كرة كبيرة ويلقفها"}, {"id": "103", "text": "يصنع أشكالاً من الصلصال مكونة من 2-3 3 أجزاء تركب معاً"}, {"id": "104", "text": "يقص منحنى"}, {"id": "105", "text": "يقوم بتركيب أشياء ذات قلاووظ"}, {"id": "106", "text": "ينزل السلم مع تبديل القدمين"}, {"id": "107", "text": "يقود دراجة ذات ثلاث عجلات مستخدماً البدال، وينعطف عند الأركان"}, {"id": "108", "text": "يثب على قدم واحدة خمس مرات متتالية"}, {"id": "109", "text": "يقص دائرة قطرها 5 سم"}, {"id": "110", "text": "يرسم صور بسيطة واضحة المعالم مثل بنت - ولد أو شجرة ."}, {"id": "111", "text": "يقص أشكالا بسيطة ويلصقها ."}]}, {"category_name": "السن من 5-6 (5-6 years)", "questions": [{"id": "112", "text": "كتب حروفاً بخط النسخ بحجم كبير في أي مكان على الورقة"}, {"id": "113", "text": "يمشي على عارضة الاتزان للأمام والخلف وبالجنب"}, {"id": "114", "text": "يحجل"}, {"id": "115", "text": "يبدأ أرجحة الأرجوحة ويحافظ على حركتها"}, {"id": "116", "text": "يفرد أصابع يده، ويلمس كلا منها بابهام نفس اليد (التسبيح)"}, {"id": "117", "text": "ينسخ أشكال الحروف النسخ وهي مشبكة بحجم صغير"}, {"id": "118", "text": "صعد درجات سلم نقالي ، أو يصعد سلالم زحليقة بارتفاع 3 أمتار كي يتزحلق"}, {"id": "119", "text": "يدق مسماراً بالشاكوش"}, {"id": "120", "text": "ينطط كرة باليد مع التحكم في الاتجاه"}, {"id": "121", "text": "يلون داخل حدود الشكل بنسبة %95"}, {"id": "122", "text": "يستطيع قص صورة من مجلة أو كتالوج دون الانحراف عن حافة الصورة بأكثر من 3 مم"}, {"id": "123", "text": "يستخدم مبراة الأقلام"}, {"id": "124", "text": "ينسخ الرسومات المركبة +"}, {"id": "125", "text": "يقطع أشكالاً بسيطة من الورق"}, {"id": "126", "text": "يثنى قطعة مربعة من الورق مرتين عند القطرين على سبيل التقليد"}, {"id": "127", "text": "يلقف يشفط # كرة لينة أو كيس حبوب بيد واحدة"}, {"id": "128", "text": "يستطيع وثب #نط #* الحبل بنفسه"}, {"id": "129", "text": "يضرب كرة بمضرب أو عصا"}, {"id": "130", "text": "يلتقط شيئاً من على الأرض أثناء الجري"}, {"id": "131", "text": "يركب الدراجة ذات المجلتين"}, {"id": "132", "text": "يمشي أو يلعب في حمام سباحة يصل فيه الماء إلى وسطه"}, {"id": "133", "text": "يقود لعبة صغيرة + ذات عجلات يتم امتطاؤها ويوجهها باستخدام قدم واحدة"}, {"id": "134", "text": "يثب عالياً ويدور على قدم واحدة"}, {"id": "135", "text": "يكتب اسمه بحروف مشبكة بخط النسخ على ورقة ولا ينحرف عن السطر"}, {"id": "136", "text": "يثب من ارتفاع 30 سم ويهبط على مشطى القدمين"}, {"id": "137", "text": "يقف على قدم واحدة بدون استناد مغلقاً عينيه لمدة 10 ثوان"}, {"id": "138", "text": "يتعلق لمدة 10 ثوان في قضيب أفقي حاملاً وزنه على ذراعيه"}]}]}];

    // 3. GLOBAL STATE
    let currentUser = null;
    let currentProfile = null;
    let allCases = [];
    let activeCase = null;

    // Test Navigation State
    let testState = {
      domainIdx: 0,
      catIdx: 0,
      qIdx: 0,
      consecutiveNo: 0,
      domainDays: 0,
      unsavedChanges: 0,
      isEditSingleDomain: false
    };

    let reportFilter = 'all';
    let reportChartInstance = null;

    // ==================== INITIALIZATION & AUTH ====================
    window.addEventListener('DOMContentLoaded', async () => {
      const today = new Date().toISOString().split('T')[0];
      const testDateInput = document.getElementById('new-case-testdate');
      if (testDateInput) testDateInput.value = today;

      const { data: { session } } = await supabaseClient.auth.getSession();
      if (session) {
        await onUserAuthenticated(session.user);
      } else {
        showAuthView();
      }

      supabaseClient.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_OUT') {
          currentUser = null;
          currentProfile = null;
          showAuthView();
        }
      });
    });

    function showAuthView() {
      document.getElementById('main-navbar').classList.add('hidden');
      ['view-dashboard', 'view-test', 'view-report', 'view-admin'].forEach(id => {
        document.getElementById(id).classList.add('hidden');
      });
      document.getElementById('view-auth').classList.remove('hidden');
    }

    function switchAuthTab(tab) {
      const loginForm = document.getElementById('form-login');
      const regForm = document.getElementById('form-register');
      const tabLogin = document.getElementById('tab-login');
      const tabReg = document.getElementById('tab-register');

      if (tab === 'login') {
        loginForm.classList.remove('hidden');
        regForm.classList.add('hidden');
        tabLogin.className = 'flex-1 py-2 text-sm font-bold rounded-lg bg-white text-blue-700 shadow-sm transition';
        tabReg.className = 'flex-1 py-2 text-sm font-bold rounded-lg text-slate-600 hover:text-slate-900 transition';
      } else {
        loginForm.classList.add('hidden');
        regForm.classList.remove('hidden');
        tabReg.className = 'flex-1 py-2 text-sm font-bold rounded-lg bg-white text-emerald-700 shadow-sm transition';
        tabLogin.className = 'flex-1 py-2 text-sm font-bold rounded-lg text-slate-600 hover:text-slate-900 transition';
      }
    }

    async function handleLogin(e) {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      setLoading(true, 'جاري تسجيل الدخول...');

      const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
      setLoading(false);

      if (error) {
        showToast('خطأ في الدخول: ' + error.message, '❌');
        return;
      }
      await onUserAuthenticated(data.user);
    }

    async function handleRegister(e) {
      e.preventDefault();
      const fullName = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;
      setLoading(true, 'جاري إنشاء الحساب...');

      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } }
      });
      setLoading(false);

      if (error) {
        showToast('تعذر إنشاء الحساب: ' + error.message, '❌');
        return;
      }
      if (data.user) {
        showToast('تم إنشاء الحساب بنجاح!', '✅');
        await onUserAuthenticated(data.user);
      }
    }

    async function onUserAuthenticated(user) {
      currentUser = user;
      setLoading(true, 'جاري تحميل بيانات المستخدم...');

      const { data: profile, error } = await supabaseClient
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      setLoading(false);

      if (error || !profile) {
        showToast('تعذر تحميل ملف الصلاحيات. تأكد من تشغيل كود SQL في Supabase.', '⚠️');
        return;
      }

      if (!profile.is_active) {
        await supabaseClient.auth.signOut();
        showToast('تم إيقاف هذا الحساب من قبل مدير النظام.', '🚫');
        return;
      }

      currentProfile = profile;
      document.getElementById('view-auth').classList.add('hidden');
      document.getElementById('main-navbar').classList.remove('hidden');

      document.getElementById('nav-user-name').textContent = profile.full_name;
      document.getElementById('nav-user-role').textContent = profile.role === 'admin' ? 'مدير النظام (Admin)' : 'أخصائي تقييم';

      if (profile.role === 'admin') {
        document.getElementById('nav-admin-btn').classList.remove('hidden');
      } else {
        document.getElementById('nav-admin-btn').classList.add('hidden');
      }

      await navigateTo('dashboard');
    }

    async function handleLogout() {
      await supabaseClient.auth.signOut();
    }

    // ==================== NAVIGATION ====================
    async function navigateTo(viewName) {
      ['view-dashboard', 'view-test', 'view-report', 'view-admin'].forEach(id => {
        document.getElementById(id).classList.add('hidden');
      });
      document.getElementById('view-' + viewName).classList.remove('hidden');

      if (viewName === 'dashboard') {
        await loadCases();
      } else if (viewName === 'admin') {
        await loadAdminUsers();
      }
    }

    // ==================== CASE MATH & HELPERS (Exact Port from Case.java & TestActivity.java) ====================
    function getChronologicalAgeInDays(dobStr, testDateStr) {
      const dob = new Date(dobStr);
      const testDate = new Date(testDateStr);
      const diffMillis = testDate.getTime() - dob.getTime();
      const days = diffMillis / (1000 * 60 * 60 * 24);
      return days > 0 ? days : 1.0;
    }

    function convertDaysToYMD(totalDays) {
      if (!totalDays || totalDays < 1) return "أقل من يوم";
      const years = Math.floor(totalDays / 360);
      const remainingDays = totalDays % 360;
      const months = Math.floor(remainingDays / 30);
      const days = Math.round(remainingDays % 30);

      const parts = [];
      if (years > 0) parts.push(years + " سنة");
      if (months > 0) parts.push(months + " أشهر");
      if (days > 0) parts.push(days + " أيام");

      return parts.length > 0 ? parts.join(" و ") : "0 سنة 0 أشهر 0 أيام";
    }

    function formatChronologicalAge(dobStr, testDateStr) {
      const totalDays = getChronologicalAgeInDays(dobStr, testDateStr);
      const years = Math.floor(totalDays / 365.25);
      const rem = totalDays % 365.25;
      const months = Math.floor(rem / 30.44);
      const days = Math.floor((rem % 30.44));
      return `${years} سنة و ${months} شهر و ${days} يوم (${Math.round(totalDays / 30.44)} شهر)`;
    }

    function makeQuestionKey(qId, domainName, ageCategory) {
      return `${qId}_${domainName}_${ageCategory.trim().toLowerCase()}`;
    }

    // ==================== DASHBOARD & CASES CRUD ====================
    async function loadCases() {
      setLoading(true, 'جاري تحميل الحالات...');
      let query = supabaseClient
        .from('cases')
        .select('*, profiles:user_id(full_name)')
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false });

      const { data, error } = await query;
      setLoading(false);

      if (error) {
        showToast('خطأ في تحميل الحالات: ' + error.message, '❌');
        return;
      }

      allCases = data || [];
      updateDashboardStats();
      renderCasesList();
    }

    function updateDashboardStats() {
      document.getElementById('stat-total-cases').textContent = allCases.length;
      const completed = allCases.filter(c => c.overall && c.overall.developmentalQuotient > 0).length;
      document.getElementById('stat-completed-cases').textContent = completed;
      document.getElementById('stat-inprogress-cases').textContent = allCases.length - completed;
      document.getElementById('stat-pinned-cases').textContent = allCases.filter(c => c.is_pinned).length;
    }

    function renderCasesList() {
      const search = document.getElementById('search-cases').value.trim().toLowerCase();
      const filter = document.getElementById('filter-cases').value;
      const sort = document.getElementById('sort-cases').value;

      let filtered = allCases.filter(c => {
        const specialistName = c.profiles?.full_name || '';
        const matchesSearch = c.name.toLowerCase().includes(search) || specialistName.toLowerCase().includes(search);
        if (!matchesSearch) return false;

        const isCompleted = c.overall && Object.keys(c.results || {}).length > 0;
        if (filter === 'pinned') return c.is_pinned;
        if (filter === 'completed') return isCompleted;
        if (filter === 'inprogress') return !isCompleted;
        return true;
      });

      filtered.sort((a, b) => {
        if (a.is_pinned !== b.is_pinned) return b.is_pinned ? 1 : -1;
        if (sort === 'name') return a.name.localeCompare(b.name, 'ar');
        if (sort === 'oldest') return new Date(a.created_at) - new Date(b.created_at);
        return new Date(b.created_at) - new Date(a.created_at);
      });

      const grid = document.getElementById('cases-grid');
      const empty = document.getElementById('cases-empty');

      if (filtered.length === 0) {
        grid.innerHTML = '';
        empty.classList.remove('hidden');
        return;
      }

      empty.classList.add('hidden');
      grid.innerHTML = filtered.map(c => {
        const hasResults = c.overall && Object.keys(c.results || {}).length > 0;
        const dq = hasResults ? c.overall.developmentalQuotient : null;
        const devAge = hasResults ? c.overall.developmentalAgeString : 'لم يكتمل بعد';
        const specialistName = c.profiles?.full_name || '';

        let badgeHtml = `<span class="bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-1 rounded-lg">قيد التقييم</span>`;
        if (dq !== null) {
          const color = dq >= 80 ? 'bg-emerald-100 text-emerald-800' : (dq >= 50 ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800');
          badgeHtml = `<span class="${color} text-xs font-extrabold px-2.5 py-1 rounded-lg">النسبة: ${dq}%</span>`;
        }

        return `
          <div class="glass-card rounded-2xl p-5 flex flex-col justify-between hover:border-blue-400 transition relative ${c.is_pinned ? 'ring-2 ring-blue-500/40' : ''}">
            <div>
              <div class="flex justify-between items-start gap-2 mb-3">
                <div>
                  <h3 class="font-extrabold text-slate-800 text-lg">${escapeHtml(c.name)}</h3>
                  <p class="text-xs text-slate-500 mt-0.5">تاريخ التقييم: ${c.test_date}</p>
                </div>
                <div class="flex items-center gap-1">
                  <button onclick="togglePinCase('${c.id}', ${!c.is_pinned})" title="تثبيت الحالة"
                    class="p-1.5 rounded-lg hover:bg-slate-100 text-sm ${c.is_pinned ? 'text-blue-600' : 'text-slate-400'}">
                    📌
                  </button>
                  <button onclick="deleteCase('${c.id}', '${escapeHtml(c.name)}')" title="حذف الحالة"
                    class="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 text-sm">
                    🗑️
                  </button>
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-2 mb-3">
                ${badgeHtml}
                <span class="text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">${(c.selected_domains || []).length} مجالات</span>
              </div>

              <div class="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 space-y-1">
                <div><strong>العمر التطوري:</strong> ${devAge}</div>
                ${currentProfile?.role === 'admin' && specialistName ? `<div><strong>الأخصائي:</strong> ${escapeHtml(specialistName)}</div>` : ''}
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100">
              <button onclick="startAssessmentForCase('${c.id}')"
                class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-3 rounded-xl text-xs transition">
                ${hasResults ? '✏️ استكمال التقييم' : '▶️ بدء التقييم'}
              </button>
              <button onclick="openReportForCase('${c.id}')"
                class="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2 px-3 rounded-xl text-xs transition">
                📄 عرض التقرير
              </button>
            </div>
          </div>
        `;
      }).join('');
    }

    function openNewCaseModal() {
      const list = document.getElementById('new-case-domains-list');
      list.innerHTML = PORTAGE_DOMAINS.map((d, idx) => `
        <label class="flex items-center gap-3 p-2 rounded-lg hover:bg-white cursor-pointer">
          <input type="checkbox" name="domain-select" value="${escapeHtml(d.domain_name)}" ${idx > 0 ? 'checked' : ''}
            class="w-4 h-4 text-blue-600 rounded focus:ring-blue-500" />
          <span class="text-sm font-bold text-slate-700">${escapeHtml(d.domain_name)}</span>
        </label>
      `).join('');
      document.getElementById('new-case-name').value = '';
      document.getElementById('new-case-dob').value = '';
      openModal('modal-new-case');
    }

    function toggleAllDomainsCheckbox() {
      const boxes = document.querySelectorAll('input[name="domain-select"]');
      const allChecked = Array.from(boxes).every(b => b.checked);
      boxes.forEach(b => b.checked = !allChecked);
    }

    async function handleCreateCase(e) {
      e.preventDefault();
      const name = document.getElementById('new-case-name').value.trim();
      const dob = document.getElementById('new-case-dob').value;
      const testDate = document.getElementById('new-case-testdate').value;
      const selectedDomains = Array.from(document.querySelectorAll('input[name="domain-select"]:checked')).map(b => b.value);

      if (selectedDomains.length === 0) {
        showToast('يرجى اختيار مجال واحد على الأقل للتقييم', '⚠️');
        return;
      }

      setLoading(true, 'جاري إنشاء ملف الحالة...');
      const { data, error } = await supabaseClient
        .from('cases')
        .insert({
          user_id: currentUser.id,
          name,
          date_of_birth: dob,
          test_date: testDate,
          selected_domains: selectedDomains,
          results: {},
          answered_correct_ids: {},
          failed_items: [],
          skipped_items: []
        })
        .select()
        .single();

      setLoading(false);

      if (error) {
        showToast('خطأ في حفظ الحالة: ' + error.message, '❌');
        return;
      }

      closeModal('modal-new-case');
      allCases.unshift(data);
      startAssessmentForCase(data.id);
    }

    async function togglePinCase(caseId, pinState) {
      const { error } = await supabaseClient.from('cases').update({ is_pinned: pinState }).eq('id', caseId);
      if (!error) {
        const c = allCases.find(x => x.id === caseId);
        if (c) c.is_pinned = pinState;
        updateDashboardStats();
        renderCasesList();
      }
    }

    async function deleteCase(caseId, caseName) {
      if (!confirm(`هل أنت متأكد من حذف ملف الحالة "${caseName}" نهائياً؟`)) return;
      setLoading(true, 'جاري الحذف...');
      const { error } = await supabaseClient.from('cases').delete().eq('id', caseId);
      setLoading(false);
      if (!error) {
        allCases = allCases.filter(x => x.id !== caseId);
        updateDashboardStats();
        renderCasesList();
        showToast('تم حذف الحالة بنجاح', '🗑️');
      }
    }

    // ==================== ASSESSMENT ENGINE (TestActivity.java Logic) ====================
    function getSelectedDomainObjects(caseObj) {
      const sel = caseObj.selected_domains || [];
      if (sel.length === 0) return PORTAGE_DOMAINS;
      return PORTAGE_DOMAINS.filter(d => sel.includes(d.domain_name));
    }

    function startAssessmentForCase(caseId, specificDomainIndex = null) {
      activeCase = JSON.parse(JSON.stringify(allCases.find(c => c.id === caseId)));
      if (!activeCase) return;

      activeCase.results = activeCase.results || {};
      activeCase.answered_correct_ids = activeCase.answered_correct_ids || {};
      activeCase.failed_items = activeCase.failed_items || [];
      activeCase.skipped_items = activeCase.skipped_items || [];

      document.getElementById('test-case-name').textContent = activeCase.name;
      document.getElementById('test-case-age').textContent = 'العمر الزمني: ' + formatChronologicalAge(activeCase.date_of_birth, activeCase.test_date);

      testState = {
        domainIdx: specificDomainIndex !== null ? specificDomainIndex : 0,
        catIdx: 0,
        qIdx: 0,
        consecutiveNo: 0,
        domainDays: 0,
        unsavedChanges: 0,
        isEditSingleDomain: specificDomainIndex !== null
      };

      navigateTo('test');
      loadDomainInTest(testState.domainIdx, true);
    }

    function renderTestDomainTabs() {
      const domains = getSelectedDomainObjects(activeCase);
      const container = document.getElementById('test-domain-tabs');
      container.innerHTML = domains.map((d, idx) => {
        const isCurrent = idx === testState.domainIdx;
        const hasRes = activeCase.results && activeCase.results[d.domain_name];
        const shortName = d.domain_name.split('(')[0].trim();
        return `
          <button onclick="switchTestDomain(${idx})"
            class="px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap border transition ${
              isCurrent
                ? 'bg-blue-600 text-white border-blue-600 shadow'
                : (hasRes ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50')
            }">
            ${shortName} ${hasRes ? '✓' : ''}
          </button>
        `;
      }).join('');
    }

    function switchTestDomain(idx) {
      recalculateCurrentDomainStats();
      saveCurrentDomainScoreToCase();
      saveCaseToSupabase(true);
      testState.domainIdx = idx;
      loadDomainInTest(idx, true);
    }

    function loadDomainInTest(domainIdx, seekFirstUnanswered = true) {
      const domains = getSelectedDomainObjects(activeCase);
      if (domainIdx >= domains.length) {
        finishAssessment();
        return;
      }

      testState.domainIdx = domainIdx;
      testState.catIdx = 0;
      testState.qIdx = 0;

      renderTestDomainTabs();
      recalculateCurrentDomainStats();

      if (seekFirstUnanswered) {
        const domain = domains[domainIdx];
        let found = false;
        for (let c = 0; c < domain.age_categories.length; c++) {
          const qs = domain.age_categories[c].questions;
          for (let q = 0; q < qs.length; q++) {
            if (!isQuestionAnswered(domain.domain_name, domain.age_categories[c].category_name, qs[q].id)) {
              testState.catIdx = c;
              testState.qIdx = q;
              found = true;
              break;
            }
          }
          if (found) break;
        }
        // If all questions in domain were already answered, stay at the last question for review
        if (!found && domain.age_categories.length > 0) {
          const lastCat = domain.age_categories.length - 1;
          testState.catIdx = lastCat;
          testState.qIdx = Math.max(0, domain.age_categories[lastCat].questions.length - 1);
        }
      }

      renderCurrentQuestion();
    }

    function isQuestionAnswered(domainName, catName, qId) {
      const key = makeQuestionKey(qId, domainName, catName);
      const correctList = activeCase.answered_correct_ids[domainName] || [];
      if (correctList.includes(key)) return 'yes';

      const isFailed = activeCase.failed_items.some(item => item.id === String(qId) && item.domain === domainName);
      if (isFailed) return 'no';

      return null;
    }

    function recalculateCurrentDomainStats() {
      const domains = getSelectedDomainObjects(activeCase);
      const domain = domains[testState.domainIdx];
      if (!domain) return;

      let accDays = 0;
      let streakNo = 0;

      for (const cat of domain.age_categories) {
        const numQ = cat.questions.length;
        const daysPerQuestion = numQ > 0 ? 360.0 / numQ : 0;

        for (const q of cat.questions) {
          const status = isQuestionAnswered(domain.domain_name, cat.category_name, q.id);
          if (status === 'yes') {
            accDays += daysPerQuestion;
            streakNo = 0;
          } else if (status === 'no') {
            streakNo++;
          }
        }
      }

      testState.domainDays = accDays;
      testState.consecutiveNo = streakNo;

      document.getElementById('test-consecutive-no').textContent = streakNo;
      document.getElementById('test-domain-days').textContent = convertDaysToYMD(accDays);
    }

    function renderCurrentQuestion() {
      const domains = getSelectedDomainObjects(activeCase);
      const domain = domains[testState.domainIdx];
      if (!domain) return;

      const cat = domain.age_categories[testState.catIdx];
      const question = cat.questions[testState.qIdx];

      // Total questions in domain & current flat index
      let totalInDomain = 0;
      let currentFlatIdx = 0;
      domain.age_categories.forEach((c, cIdx) => {
        if (cIdx < testState.catIdx) currentFlatIdx += c.questions.length;
        if (cIdx === testState.catIdx) currentFlatIdx += testState.qIdx + 1;
        totalInDomain += c.questions.length;
      });

      document.getElementById('test-domain-title').textContent = domain.domain_name;
      document.getElementById('test-progress-text').textContent = `بند ${currentFlatIdx} من ${totalInDomain}`;
      document.getElementById('test-progress-bar').style.width = `${Math.round((currentFlatIdx / totalInDomain) * 100)}%`;
      document.getElementById('test-age-category').textContent = cat.category_name;
      document.getElementById('test-question-text').textContent = `${question.id} - ${question.text}`;
      document.getElementById('test-question-counter').textContent = `${currentFlatIdx} / ${totalInDomain}`;

      const prevStatus = isQuestionAnswered(domain.domain_name, cat.category_name, question.id);
      const badgeWrap = document.getElementById('test-prev-answer-badge');
      const badgeSpan = badgeWrap.querySelector('span');

      if (prevStatus === 'yes') {
        badgeWrap.classList.remove('hidden');
        badgeSpan.className = 'px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800';
        badgeSpan.textContent = 'إجابتك المسجلة: نعم ✅';
      } else if (prevStatus === 'no') {
        badgeWrap.classList.remove('hidden');
        badgeSpan.className = 'px-3 py-1 rounded-full text-xs font-extrabold bg-rose-100 text-rose-800';
        badgeSpan.textContent = 'إجابتك المسجلة: لا ❌';
      } else {
        badgeWrap.classList.add('hidden');
      }
    }

    async function answerQuestion(isYes) {
      const domains = getSelectedDomainObjects(activeCase);
      const domain = domains[testState.domainIdx];
      const cat = domain.age_categories[testState.catIdx];
      const question = cat.questions[testState.qIdx];
      const domainName = domain.domain_name;
      const qKey = makeQuestionKey(question.id, domainName, cat.category_name);

      // Remove from skipped if it was skipped before
      activeCase.skipped_items = activeCase.skipped_items.filter(
        item => !(item.id === String(question.id) && item.domain === domainName)
      );

      if (isYes) {
        // Remove from failed_items
        activeCase.failed_items = activeCase.failed_items.filter(
          item => !(item.id === String(question.id) && item.domain === domainName)
        );
        // Add to answered_correct_ids
        if (!activeCase.answered_correct_ids[domainName]) {
          activeCase.answered_correct_ids[domainName] = [];
        }
        if (!activeCase.answered_correct_ids[domainName].includes(qKey)) {
          activeCase.answered_correct_ids[domainName].push(qKey);
        }
      } else {
        // Remove from answered_correct_ids
        if (activeCase.answered_correct_ids[domainName]) {
          activeCase.answered_correct_ids[domainName] = activeCase.answered_correct_ids[domainName].filter(k => k !== qKey);
        }
        // Add to failed_items
        const exists = activeCase.failed_items.some(item => item.id === String(question.id) && item.domain === domainName);
        if (!exists) {
          activeCase.failed_items.push({
            id: String(question.id),
            domain: domainName,
            ageCategory: cat.category_name,
            text: question.text
          });
        }
      }

      recalculateCurrentDomainStats();
      saveCurrentDomainScoreToCase();

      testState.unsavedChanges++;
      if (testState.unsavedChanges >= 10) {
        saveCaseToSupabase(true);
        testState.unsavedChanges = 0;
      }

      // Check Stop Rule (7 consecutive Nos)
      if (!isYes && testState.consecutiveNo >= 7) {
        const isLastDomain = testState.domainIdx >= domains.length - 1;
        const msg = isLastDomain
          ? 'تم تسجيل 7 إجابات (لا) متتالية. وفقاً لقواعد مقياس بورتيج، يجب إيقاف هذا المجال. هذا هو المجال الأخير، هل تريد إنهاء الاختبار وعرض التقرير؟'
          : 'تم تسجيل 7 إجابات (لا) متتالية. وفقاً لقواعد مقياس بورتيج، يجب إيقاف هذا المجال والانتقال للمجال التالي.';

        document.getElementById('stop-rule-msg').textContent = msg;
        const confirmBtn = document.getElementById('btn-stop-rule-confirm');
        confirmBtn.textContent = isLastDomain ? 'إنهاء وعرض التقرير 📄' : 'الانتقال للمجال التالي ⬅️';
        confirmBtn.onclick = async () => {
          closeModal('modal-stop-rule');
          collectSkippedForCurrentDomain();
          saveCurrentDomainScoreToCase();
          await saveCaseToSupabase(true);
          if (isLastDomain || testState.isEditSingleDomain) {
            await finishAssessment();
          } else {
            loadDomainInTest(testState.domainIdx + 1, true);
          }
        };
        openModal('modal-stop-rule');
        return;
      }

      await nextQuestion();
    }

    function collectSkippedForCurrentDomain() {
      const domains = getSelectedDomainObjects(activeCase);
      const domain = domains[testState.domainIdx];
      const domainName = domain.domain_name;

      for (let c = testState.catIdx; c < domain.age_categories.length; c++) {
        const cat = domain.age_categories[c];
        const startQ = (c === testState.catIdx) ? testState.qIdx + 1 : 0;
        for (let q = startQ; q < cat.questions.length; q++) {
          const question = cat.questions[q];
          if (!isQuestionAnswered(domainName, cat.category_name, question.id)) {
            const alreadySkipped = activeCase.skipped_items.some(
              item => item.id === String(question.id) && item.domain === domainName
            );
            if (!alreadySkipped) {
              activeCase.skipped_items.push({
                id: String(question.id),
                domain: domainName,
                ageCategory: cat.category_name,
                text: question.text
              });
            }
          }
        }
      }
    }

    async function nextQuestion() {
      const domains = getSelectedDomainObjects(activeCase);
      const domain = domains[testState.domainIdx];
      const cat = domain.age_categories[testState.catIdx];

      if (testState.qIdx + 1 < cat.questions.length) {
        testState.qIdx++;
        renderCurrentQuestion();
      } else if (testState.catIdx + 1 < domain.age_categories.length) {
        testState.catIdx++;
        testState.qIdx = 0;
        renderCurrentQuestion();
      } else {
        // Domain finished!
        saveCurrentDomainScoreToCase();
        await saveCaseToSupabase(true);

        if (testState.isEditSingleDomain) {
          showToast('تم حفظ تعديلات المجال بنجاح', '✅');
          await finishAssessment();
          return;
        }

        if (testState.domainIdx + 1 < domains.length) {
          showToast('اكتمل المجال! جاري الانتقال للمجال التالي...', '🎉');
          loadDomainInTest(testState.domainIdx + 1, true);
        } else {
          await finishAssessment();
        }
      }
    }

    function prevQuestion() {
      const domains = getSelectedDomainObjects(activeCase);
      const domain = domains[testState.domainIdx];

      if (testState.qIdx > 0) {
        testState.qIdx--;
        renderCurrentQuestion();
      } else if (testState.catIdx > 0) {
        testState.catIdx--;
        testState.qIdx = domain.age_categories[testState.catIdx].questions.length - 1;
        renderCurrentQuestion();
      } else {
        showToast('هذا هو أول سؤال في هذا المجال', 'ℹ️');
      }
    }

    function saveCurrentDomainScoreToCase() {
      const domains = getSelectedDomainObjects(activeCase);
      const domain = domains[testState.domainIdx];
      if (!domain) return;

      const chronoDays = getChronologicalAgeInDays(activeCase.date_of_birth, activeCase.test_date);
      const adjustedChrono = Math.min(chronoDays, 2160); // 6 years cap (2160 days)
      const dq = adjustedChrono > 0 ? Math.round((testState.domainDays / adjustedChrono) * 100) : 0;

      activeCase.results[domain.domain_name] = {
        totalDays: testState.domainDays,
        developmentalAgeString: convertDaysToYMD(testState.domainDays),
        developmentalQuotient: dq
      };
    }

    function recalculateOverallResults() {
      const domains = getSelectedDomainObjects(activeCase);
      for (const d of domains) {
        if (!activeCase.results[d.domain_name]) {
          activeCase.results[d.domain_name] = {
            totalDays: 0,
            developmentalAgeString: '0 سنة 0 أشهر 0 أيام',
            developmentalQuotient: 0
          };
        }
      }

      const entries = Object.values(activeCase.results);
      const totalDays = entries.reduce((sum, r) => sum + (r.totalDays || 0), 0);
      const avgDays = entries.length > 0 ? totalDays / entries.length : 0;

      const chronoDays = getChronologicalAgeInDays(activeCase.date_of_birth, activeCase.test_date);
      const adjustedChrono = Math.min(chronoDays, 2160);
      const overallDQ = adjustedChrono > 0 ? Math.round((avgDays / adjustedChrono) * 100) : 0;

      activeCase.overall = {
        developmentalAgeInDays: avgDays,
        developmentalAgeString: convertDaysToYMD(avgDays),
        developmentalQuotient: overallDQ
      };
    }

    async function saveCaseToSupabase(silent = false) {
      if (!activeCase) return;
      if (!silent) setLoading(true, 'جاري حفظ البيانات...');

      const { error } = await supabaseClient
        .from('cases')
        .update({
          results: activeCase.results,
          overall: activeCase.overall,
          answered_correct_ids: activeCase.answered_correct_ids,
          failed_items: activeCase.failed_items,
          skipped_items: activeCase.skipped_items,
          updated_at: new Date().toISOString()
        })
        .eq('id', activeCase.id);

      if (!silent) setLoading(false);

      if (error) {
        showToast('خطأ في الحفظ: ' + error.message, '❌');
      } else {
        const idx = allCases.findIndex(c => c.id === activeCase.id);
        if (idx !== -1) allCases[idx] = JSON.parse(JSON.stringify(activeCase));
        if (!silent) showToast('تم حفظ التقييم بنجاح', '✅');
      }
    }

    async function saveAndExitTest() {
      recalculateCurrentDomainStats();
      saveCurrentDomainScoreToCase();
      recalculateOverallResults();
      await saveCaseToSupabase(false);
      openReportForCase(activeCase.id);
    }

    async function finishAssessment() {
      recalculateCurrentDomainStats();
      saveCurrentDomainScoreToCase();
      recalculateOverallResults();
      await saveCaseToSupabase(false);
      openReportForCase(activeCase.id);
    }

    // ==================== REPORT VIEW & PDF PRINT ====================
    function openReportForCase(caseId) {
      activeCase = JSON.parse(JSON.stringify(allCases.find(c => c.id === caseId)));
      if (!activeCase) return;

      recalculateOverallResults();
      reportFilter = 'all';

      // Report Header & Info
      const d = new Date();
      const repNum = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
      document.getElementById('rep-number').textContent = repNum;
      document.getElementById('rep-test-date').textContent = activeCase.test_date;
      document.getElementById('rep-name').textContent = activeCase.name;
      document.getElementById('rep-dob').textContent = activeCase.date_of_birth;
      document.getElementById('rep-chrono-age').textContent = formatChronologicalAge(activeCase.date_of_birth, activeCase.test_date);
      document.getElementById('rep-overall-age').textContent = activeCase.overall?.developmentalAgeString || '0 يوم';
      document.getElementById('rep-overall-dq').textContent = activeCase.overall?.developmentalQuotient ?? 0;

      // Summary Table
      const tbody = document.getElementById('rep-summary-tbody');
      const domains = getSelectedDomainObjects(activeCase);
      const chartLabels = [];
      const chartValues = [];

      tbody.innerHTML = domains.map(dom => {
        const res = activeCase.results[dom.domain_name] || { totalDays: 0, developmentalAgeString: '0 يوم', developmentalQuotient: 0 };
        const months = (res.totalDays / 30.44).toFixed(1);
        chartLabels.push(getShortDomainName(dom.domain_name));
        chartValues.push(res.developmentalQuotient);

        return `
          <tr class="hover:bg-slate-50">
            <td class="p-2.5 border border-slate-200 font-bold text-right">${escapeHtml(dom.domain_name)}</td>
            <td class="p-2.5 border border-slate-200">${res.developmentalAgeString}</td>
            <td class="p-2.5 border border-slate-200 font-bold">${months} شهر</td>
            <td class="p-2.5 border border-slate-200 font-extrabold text-blue-700">${res.developmentalQuotient}%</td>
          </tr>
        `;
      }).join('');

      renderReportChart(chartLabels, chartValues);
      renderReportDetails();
      navigateTo('report');
    }

    function getShortDomainName(name) {
      const lower = name.toLowerCase();
      if (lower.includes('motor')) return 'حركي';
      if (lower.includes('social')) return 'اجتماعي';
      if (lower.includes('language')) return 'لغوي';
      if (lower.includes('cognitive')) return 'معرفي';
      if (lower.includes('self')) return 'رعاية ذاتية';
      if (lower.includes('infant')) return 'نمو الرضيع';
      return name.split('(')[0].trim();
    }

    function renderReportChart(labels, values) {
      const ctx = document.getElementById('reportChart').getContext('2d');
      if (reportChartInstance) {
        reportChartInstance.destroy();
      }
      reportChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'النسبة التطورية (%)',
            data: values,
            backgroundColor: ['#2563eb', '#9333ea', '#0d9488', '#e11d48', '#f59e0b', '#0284c7'],
            borderRadius: 8,
            barThickness: 42
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 100,
              ticks: { font: { family: 'Cairo', weight: 'bold' } }
            },
            x: {
              ticks: { font: { family: 'Cairo', weight: 'bold', size: 12 } }
            }
          }
        }
      });
    }

    function setReportItemFilter(filter) {
      reportFilter = filter;
      ['all', 'failed', 'skipped', 'correct'].forEach(f => {
        const btn = document.getElementById('rep-filter-' + f);
        if (f === filter) {
          btn.classList.add('ring-2', 'ring-offset-1', 'ring-slate-800');
        } else {
          btn.classList.remove('ring-2', 'ring-offset-1', 'ring-slate-800');
        }
      });
      renderReportDetails();
    }

    function renderReportDetails() {
      const container = document.getElementById('rep-details-container');
      const domains = getSelectedDomainObjects(activeCase);

      container.innerHTML = domains.map(dom => {
        const dName = dom.domain_name;
        const items = [];

        // Gather all items in domain in order
        for (const cat of dom.age_categories) {
          for (const q of cat.questions) {
            const status = isQuestionAnswered(dName, cat.category_name, q.id);
            const isSkipped = activeCase.skipped_items.some(s => s.id === String(q.id) && s.domain === dName);

            let type = null;
            if (status === 'yes') type = 'correct';
            else if (status === 'no') type = 'failed';
            else if (isSkipped) type = 'skipped';

            if (type && (reportFilter === 'all' || reportFilter === type)) {
              items.push({
                id: q.id,
                text: q.text,
                ageCategory: cat.category_name,
                type
              });
            }
          }
        }

        if (items.length === 0) return '';

        const rowsHtml = items.map(item => {
          let rowClass = 'row-correct bg-emerald-50/60';
          let statusLabel = '<span class="text-emerald-700 font-extrabold">مكتسب ✅</span>';
          if (item.type === 'failed') {
            rowClass = 'row-failed bg-rose-50';
            statusLabel = '<span class="text-rose-700 font-extrabold">يحتاج تنمية ❌</span>';
          } else if (item.type === 'skipped') {
            rowClass = 'row-skipped bg-amber-50';
            statusLabel = '<span class="text-amber-700 font-extrabold">تم التخطي ⚠️</span>';
          }

          return `
            <tr class="${rowClass}">
              <td class="p-2 border border-slate-200 font-bold text-blue-700 text-center w-16">${item.id}</td>
              <td class="p-2 border border-slate-200 text-right">${escapeHtml(item.text)}</td>
              <td class="p-2 border border-slate-200 text-center text-xs text-slate-600 w-36">${escapeHtml(item.ageCategory)}</td>
              <td class="p-2 border border-slate-200 text-center text-xs w-28">${statusLabel}</td>
            </tr>
          `;
        }).join('');

        return `
          <div class="domain-section border border-slate-200 rounded-2xl overflow-hidden">
            <div class="bg-slate-100 px-4 py-2.5 border-b border-slate-200 font-extrabold text-blue-800 text-sm">
              ${escapeHtml(dName)}
            </div>
            <table class="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr class="bg-blue-600 text-white">
                  <th class="p-2 border border-blue-700">رقم</th>
                  <th class="p-2 border border-blue-700 text-right">البند / المهارة</th>
                  <th class="p-2 border border-blue-700">الفئة العمرية</th>
                  <th class="p-2 border border-blue-700">الحالة</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
            </table>
          </div>
        `;
      }).join('');
    }

    function openEditDomainsModal() {
      const domains = getSelectedDomainObjects(activeCase);
      const list = document.getElementById('edit-domains-list');
      list.innerHTML = domains.map((d, idx) => {
        const res = activeCase.results[d.domain_name];
        const dq = res ? res.developmentalQuotient : 0;
        return `
          <button onclick="closeModal('modal-edit-domains'); startAssessmentForCase('${activeCase.id}', ${idx})"
            class="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition text-right">
            <div>
              <div class="font-bold text-slate-800 text-sm">${escapeHtml(d.domain_name)}</div>
              <div class="text-xs text-slate-500 mt-0.5">${res ? res.developmentalAgeString : 'لم يبدأ بعد'}</div>
            </div>
            <span class="bg-blue-100 text-blue-800 font-extrabold text-xs px-3 py-1 rounded-full">${dq}%</span>
          </button>
        `;
      }).join('');
      openModal('modal-edit-domains');
    }

    // ==================== ADMIN USERS MANAGEMENT ====================
    async function loadAdminUsers() {
      if (currentProfile?.role !== 'admin') return;
      setLoading(true, 'جاري تحميل قائمة المستخدمين...');

      const { data, error } = await supabaseClient
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: true });

      setLoading(false);

      if (error) {
        showToast('خطأ في تحميل المستخدمين: ' + error.message, '❌');
        return;
      }

      const tbody = document.getElementById('admin-users-tbody');
      tbody.innerHTML = (data || []).map(u => {
        const isSelf = u.id === currentUser.id;
        return `
          <tr class="hover:bg-slate-50">
            <td class="p-4 font-bold text-slate-800">${escapeHtml(u.full_name)} ${isSelf ? '<span class="text-xs text-blue-600">(أنت)</span>' : ''}</td>
            <td class="p-4 text-slate-600" dir="ltr">${escapeHtml(u.email)}</td>
            <td class="p-4">
              <span class="px-2.5 py-1 rounded-lg text-xs font-extrabold ${u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}">
                ${u.role === 'admin' ? 'مدير (Admin)' : 'أخصائي'}
              </span>
            </td>
            <td class="p-4">
              <span class="px-2.5 py-1 rounded-lg text-xs font-bold ${u.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
                ${u.is_active ? 'نشط' : 'موقوف'}
              </span>
            </td>
            <td class="p-4 space-x-2 space-x-reverse">
              ${!isSelf ? `
                <button onclick="toggleUserActive('${u.id}', ${!u.is_active})"
                  class="px-3 py-1.5 rounded-lg text-xs font-bold ${u.is_active ? 'bg-rose-50 text-rose-700 hover:bg-rose-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}">
                  ${u.is_active ? 'إيقاف الحساب' : 'تفعيل الحساب'}
                </button>
                <button onclick="toggleUserRole('${u.id}', '${u.role === 'admin' ? 'specialist' : 'admin'}')"
                  class="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200">
                  تغيير إلى ${u.role === 'admin' ? 'أخصائي' : 'مدير'}
                </button>
              ` : '<span class="text-xs text-slate-400">حساب المدير الحالي</span>'}
            </td>
          </tr>
        `;
      }).join('');
    }

    function openCreateUserModal() {
      document.getElementById('admin-new-name').value = '';
      document.getElementById('admin-new-email').value = '';
      document.getElementById('admin-new-password').value = '';
      openModal('modal-create-user');
    }

    async function handleAdminCreateUser(e) {
      e.preventDefault();
      const fullName = document.getElementById('admin-new-name').value.trim();
      const email = document.getElementById('admin-new-email').value.trim();
      const password = document.getElementById('admin-new-password').value;

      setLoading(true, 'جاري إنشاء حساب الأخصائي...');

      // Use a temporary client with persistSession: false so Admin stays logged in!
      const tempClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { persistSession: false, autoRefreshToken: false }
      });

      const { error } = await tempClient.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } }
      });

      setLoading(false);

      if (error) {
        showToast('تعذر إنشاء الحساب: ' + error.message, '❌');
        return;
      }

      closeModal('modal-create-user');
      showToast('تم إنشاء حساب الأخصائي بنجاح! يمكنه الدخول الآن.', '✅');
      await loadAdminUsers();
    }

    async function toggleUserActive(userId, newState) {
      const { error } = await supabaseClient.from('profiles').update({ is_active: newState }).eq('id', userId);
      if (!error) {
        showToast('تم تحديث حالة المستخدم', '✅');
        await loadAdminUsers();
      }
    }

    async function toggleUserRole(userId, newRole) {
      const { error } = await supabaseClient.from('profiles').update({ role: newRole }).eq('id', userId);
      if (!error) {
        showToast('تم تحديث صلاحية المستخدم', '✅');
        await loadAdminUsers();
      }
    }

    // ==================== UI UTILITIES ====================
    function openModal(id) {
      const el = document.getElementById(id);
      el.classList.remove('hidden');
      el.classList.add('flex');
    }

    function closeModal(id) {
      const el = document.getElementById(id);
      el.classList.add('hidden');
      el.classList.remove('flex');
    }

    function setLoading(show, text = 'جاري التحميل...') {
      const el = document.getElementById('loading-overlay');
      document.getElementById('loading-text').textContent = text;
      if (show) {
        el.classList.remove('hidden');
        el.classList.add('flex');
      } else {
        el.classList.add('hidden');
        el.classList.remove('flex');
      }
    }

    let toastTimer = null;
    function showToast(msg, icon = 'ℹ️') {
      const toast = document.getElementById('toast');
      document.getElementById('toast-msg').textContent = msg;
      document.getElementById('toast-icon').textContent = icon;
      toast.classList.remove('hidden');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.add('hidden');
      }, 3500);
    }

    function escapeHtml(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }
  </script>
</body>
</html>
