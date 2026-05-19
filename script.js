/* ============================================================
   script.js - ملف JavaScript للآلة الحاسبة
   يتحكم في كل منطق الحسابات وتحديث الشاشة
   ============================================================ */


/* ============================================================
   1. State Variables - متغيرات الحالة
      هذه المتغيرات تحفظ الوضع الحالي للآلة الحاسبة
   ============================================================ */

let currentInput   = '0';    // الرقم الذي يكتبه المستخدم الآن
let previousInput  = '';     // الرقم الذي أدخله المستخدم قبل اختيار العملية
let operator       = null;   // العملية الحسابية المختارة (+, -, *, /)
let shouldReset    = false;  // علامة: هل نبدأ إدخالاً جديداً بعد الضغط على عملية؟


/* ============================================================
   2. DOM Elements - عناصر الصفحة التي سنتحكم بها
      نحفظها في متغيرات لتجنب البحث عنها في كل مرة
   ============================================================ */
const expressionEl = document.getElementById('expression'); // سطر الأرقام الكبير
const resultEl     = document.getElementById('result');     // سطر النتيجة الصغير
const displayEl    = document.querySelector('.display');    // حاوية الشاشة كاملة


/* ============================================================
   3. updateDisplay() - تحديث الشاشة
      هذه الدالة مسؤولة عن عرض القيم على الشاشة
   ============================================================ */
function updateDisplay() {
  // عرض الرقم الحالي في السطر الكبير
  expressionEl.textContent = currentInput;

  // تأثير "pop" بسيط عند كل تحديث للشاشة
  expressionEl.classList.remove('pop');
  // void مجرد خدعة لإعادة تشغيل الأنيميشن
  void expressionEl.offsetWidth;
  expressionEl.classList.add('pop');

  // إذا كانت هناك عملية سابقة، اعرضها في السطر الصغير
  if (operator && previousInput) {
    // نحوّل الرمز الداخلي إلى رمز مرئي جميل
    const opSymbol = { '+': '+', '-': '−', '*': '×', '/': '÷' }[operator];
    resultEl.textContent = `${previousInput} ${opSymbol}`;
  } else {
    resultEl.textContent = '';
  }
}


/* ============================================================
   4. inputNumber(num) - إدخال رقم
      تُستدعى عند الضغط على أي رقم من 0 إلى 9
   ============================================================ */
function inputNumber(num) {
  // إذا كانت علامة الإعادة مرفوعة، ابدأ من جديد
  if (shouldReset) {
    currentInput = num;
    shouldReset  = false;
  } else {
    // إذا كان الرقم الحالي صفر فقط، استبدله
    if (currentInput === '0') {
      currentInput = num;
    } else {
      // تحقق من الحد الأقصى لطول الرقم (12 خانة)
      if (currentInput.length < 12) {
        currentInput += num;
      }
    }
  }

  updateDisplay(); // تحديث ما يظهر على الشاشة
}


/* ============================================================
   5. inputDecimal() - إدخال النقطة العشرية
      نتحقق من أن النقطة لم تُضف مسبقاً
   ============================================================ */
function inputDecimal() {
  // إذا كنا نبدأ إدخالاً جديداً بعد عملية، ابدأ بـ "0."
  if (shouldReset) {
    currentInput = '0.';
    shouldReset  = false;
    updateDisplay();
    return;
  }

  // أضف النقطة فقط إذا لم تكن موجودة أصلاً
  if (!currentInput.includes('.')) {
    currentInput += '.';
    updateDisplay();
  }
}


/* ============================================================
   6. inputPercent() - تحويل الرقم إلى نسبة مئوية
      يقسم الرقم الحالي على 100
   ============================================================ */
function inputPercent() {
  // تحويل النص إلى رقم عشري، ثم تقسيمه على 100
  let value = parseFloat(currentInput) / 100;

  // تحويله مجدداً إلى نص مناسب
  currentInput = String(value);

  updateDisplay();
}


/* ============================================================
   7. inputOperator(op) - اختيار عملية حسابية
      تُستدعى عند الضغط على +, -, ×, ÷
   ============================================================ */
function inputOperator(op) {
  // إذا كانت عندنا عملية سابقة ولم يُعاد الإدخال بعد،
  // نحسب النتيجة أولاً (عمليات متسلسلة مثل: 5 + 3 + ...)
  if (operator && !shouldReset) {
    calculate(true); // true = حساب وسيط بدون إنهاء
  }

  // احفظ الرقم الحالي كـ "الرقم السابق"
  previousInput = currentInput;

  // احفظ العملية المختارة
  operator = op;

  // ارفع علامة "ابدأ من جديد عند الإدخال القادم"
  shouldReset = true;

  updateDisplay();
}


/* ============================================================
   8. calculate(intermediate) - تنفيذ العملية الحسابية
      تُستدعى عند الضغط على = أو عند حساب وسيط
   ============================================================ */
function calculate(intermediate = false) {
  // لا تفعل شيئاً إذا لم تكن هناك عملية محددة
  if (!operator || !previousInput) return;

  // تحويل النصوص إلى أرقام حقيقية
  const prev = parseFloat(previousInput);
  const curr = parseFloat(currentInput);

  let result; // المتغير الذي يحمل الناتج

  // تنفيذ العملية المناسبة
  switch (operator) {
    case '+': result = prev + curr; break;
    case '-': result = prev - curr; break;
    case '*': result = prev * curr; break;
    case '/':
      // التعامل مع القسمة على صفر
      if (curr === 0) {
        showError();
        return;
      }
      result = prev / curr;
      break;
    default:
      return;
  }

  // تنسيق النتيجة: إذا كانت عشرية، نقطعها عند 10 أرقام
  if (result % 1 !== 0) {
    result = parseFloat(result.toFixed(10));
  }

  // تحديث الشاشة بالنتيجة
  currentInput = String(result);

  // إذا كان حساباً نهائياً (بعد =)
  if (!intermediate) {
    // اعرض العملية الكاملة في السطر الصغير
    const opSymbol = { '+': '+', '-': '−', '*': '×', '/': '÷' }[operator];
    resultEl.textContent = `${previousInput} ${opSymbol} ${curr} =`;

    // أعد تعيين العملية والرقم السابق
    operator      = null;
    previousInput = '';
    shouldReset   = true;
  } else {
    // حساب وسيط: الناتج يصبح الرقم السابق
    previousInput = currentInput;
  }

  // تحديث السطر الكبير فقط
  expressionEl.textContent = currentInput;
}


/* ============================================================
   9. clearAll() - مسح الكل (AC)
      يُعيد الآلة الحاسبة إلى حالتها الأولى
   ============================================================ */
function clearAll() {
  currentInput  = '0';    // إعادة الرقم الحالي للصفر
  previousInput = '';     // مسح الرقم السابق
  operator      = null;   // مسح العملية
  shouldReset   = false;  // إعادة العلامة

  resultEl.textContent = ''; // تفريغ السطر الصغير

  updateDisplay(); // تحديث الشاشة
}


/* ============================================================
   10. deleteLast() - حذف آخر خانة (⌫)
       يحذف آخر رقم تم إدخاله
   ============================================================ */
function deleteLast() {
  // إذا كنا في وضع النتيجة، لا تحذف
  if (shouldReset) return;

  // إذا كان الرقم خانة واحدة فقط، اجعله صفر
  if (currentInput.length === 1) {
    currentInput = '0';
  } else {
    // احذف آخر حرف من النص
    currentInput = currentInput.slice(0, -1);
  }

  updateDisplay();
}


/* ============================================================
   11. showError() - عرض رسالة الخطأ
       يُستدعى عند القسمة على صفر
   ============================================================ */
function showError() {
  currentInput  = 'Error';  // اعرض كلمة Error
  operator      = null;
  previousInput = '';
  shouldReset   = true;

  // أضف كلاس error لتشغيل أنيميشن الوميض الأحمر
  displayEl.classList.add('error');

  // أزل الكلاس بعد انتهاء الأنيميشن
  setTimeout(() => {
    displayEl.classList.remove('error');
  }, 400);

  expressionEl.textContent = 'Error';
  resultEl.textContent     = 'لا يمكن القسمة على صفر';
}


/* ============================================================
   12. Keyboard Support - دعم لوحة المفاتيح
       يسمح للمستخدم باستخدام الكيبورد مباشرة
   ============================================================ */
document.addEventListener('keydown', function(event) {
  const key = event.key;

  // الأرقام من 0 إلى 9
  if (key >= '0' && key <= '9') {
    inputNumber(key);
  }
  // العمليات الحسابية
  else if (key === '+') { inputOperator('+'); }
  else if (key === '-') { inputOperator('-'); }
  else if (key === '*') { inputOperator('*'); }
  else if (key === '/') {
    event.preventDefault(); // نمنع المتصفح من فتح البحث السريع
    inputOperator('/');
  }
  // المساواة عند الضغط على Enter أو =
  else if (key === 'Enter' || key === '=') { calculate(); }
  // النقطة العشرية
  else if (key === '.' || key === ',')     { inputDecimal(); }
  // Backspace لحذف آخر رقم
  else if (key === 'Backspace')            { deleteLast(); }
  // Escape لمسح الكل
  else if (key === 'Escape')              { clearAll(); }
  // % للنسبة المئوية
  else if (key === '%')                   { inputPercent(); }
});


/* ============================================================
   13. Init - تشغيل الآلة الحاسبة عند تحميل الصفحة
   ============================================================ */
updateDisplay(); // عرض "0" عند بدء التشغيل
