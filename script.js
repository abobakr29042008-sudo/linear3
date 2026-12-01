// الحصول على عناصر الصفحة التي سنستخدمها في البرنامج
    const imageInput = document.getElementById('imageInput');
    const originalCanvas = document.getElementById('originalCanvas');
    const processedCanvas = document.getElementById('processedCanvas');
    const originalEmpty = document.getElementById('originalEmpty');
    const processedEmpty = document.getElementById('processedEmpty');
    const status = document.getElementById('status');

    const grayBtn = document.getElementById('grayBtn');
    const bwBtn = document.getElementById('bwBtn');
    const flipBtn = document.getElementById('flipBtn');
    const brightPlusBtn = document.getElementById('brightPlusBtn');
    const brightMinusBtn = document.getElementById('brightMinusBtn');
    const resetBtn = document.getElementById('resetBtn');
    const saveBtn = document.getElementById('saveBtn');

    // تعريف الـ Context للرسم وقراءة بيانات البكسلات من الـ Canvas
    const originalContext = originalCanvas.getContext('2d', { willReadFrequently: true });
    const processedContext = processedCanvas.getContext('2d', { willReadFrequently: true });

    // المتغير الذي يحتفظ بالبيانات الأصلية للصورة بدون أي تعديل
    let originalImageData = null;

    // المتغير الذي يحتفظ بالبيانات الحالية للصورة بعد التعديل
    let processedImageData = null;

    // تحويل أي قيمة لونية إلى رقم صحيح داخل المدى من 0 إلى 255
    function clamp(value) {
      return Math.max(0, Math.min(255, value));
    }

    // تفعيل أو تعطيل أزرار العمليات حسب وجود صورة
    function setButtonsEnabled(enabled) {
      grayBtn.disabled = !enabled;
      bwBtn.disabled = !enabled;
      flipBtn.disabled = !enabled;
      brightPlusBtn.disabled = !enabled;
      brightMinusBtn.disabled = !enabled;
      resetBtn.disabled = !enabled;
      saveBtn.disabled = !enabled;
    }

    // رسم بيانات الصورة داخل الـ Canvas المعدل
    function drawProcessedImage() {
      if (!processedImageData) return;
      processedContext.putImageData(processedImageData, 0, 0);
    }

    // نسخ بيانات الصورة حتى لا نعدل الصورة الأصلية بالخطأ
    function cloneImageData(imageData) {
      return new ImageData(
        new Uint8ClampedArray(imageData.data),
        imageData.width,
        imageData.height
      );
    }

    // تحميل الصورة التي اختارها المستخدم ووضعها في الـ Canvas
    imageInput.addEventListener('change', function () {
      const file = imageInput.files[0];
      if (!file) return;

      const image = new Image();
      const imageURL = URL.createObjectURL(file);

      image.onload = function () {
        // ضبط أبعاد الـ Canvas لتساوي أبعاد الصورة الأصلية
        originalCanvas.width = image.width;
        originalCanvas.height = image.height;
        processedCanvas.width = image.width;
        processedCanvas.height = image.height;

        // رسم الصورة الأصلية على الـ Canvas الأول
        originalContext.drawImage(image, 0, 0);

        // قراءة الصورة الأصلية وتحويلها إلى مصفوفة بكسلات
        originalImageData = originalContext.getImageData(
          0,
          0,
          image.width,
          image.height
        );

        // إنشاء نسخة مستقلة للصورة المعدلة
        processedImageData = cloneImageData(originalImageData);
        drawProcessedImage();

        // إظهار الـ Canvas وإخفاء الرسائل المؤقتة
        originalCanvas.hidden = false;
        processedCanvas.hidden = false;
        originalEmpty.hidden = true;
        processedEmpty.hidden = true;

        setButtonsEnabled(true);
        status.textContent = `تم تحميل الصورة: ${image.width} × ${image.height} بكسل`;
        URL.revokeObjectURL(imageURL);
      };

      image.onerror = function () {
        status.textContent = 'حدث خطأ أثناء قراءة الصورة.';
        URL.revokeObjectURL(imageURL);
      };

      image.src = imageURL;
    });

    grayBtn.addEventListener('click', function () {
      if (!processedImageData) return;

      // عملية التحويل إلى Grayscale: تحويل كل بكسل ملون إلى درجة رمادي
      // المعادلة المستخدمة: Gray = (R + G + B) / 3
      const pixels = processedImageData.data;
      for (let i = 0; i < pixels.length; i += 4) {
        const red = pixels[i];
        const green = pixels[i + 1];
        const blue = pixels[i + 2];
        const gray = Math.round((red + green + blue) / 3);

        pixels[i] = gray;
        pixels[i + 1] = gray;
        pixels[i + 2] = gray;
      }

      drawProcessedImage();
      status.textContent = 'تم تطبيق عملية Grayscale.';
    });

    bwBtn.addEventListener('click', function () {
      if (!processedImageData) return;

      // عملية التحويل إلى Black and White: استخدام قيمة حدية Threshold
      // إذا كانت Gray أكبر من 128 يصبح البكسل أبيض، وإلا يصبح أسود
      const pixels = processedImageData.data;
      for (let i = 0; i < pixels.length; i += 4) {
        const red = pixels[i];
        const green = pixels[i + 1];
        const blue = pixels[i + 2];
        const gray = (red + green + blue) / 3;
        const blackOrWhite = gray > 128 ? 255 : 0;

        pixels[i] = blackOrWhite;
        pixels[i + 1] = blackOrWhite;
        pixels[i + 2] = blackOrWhite;
      }

      drawProcessedImage();
      status.textContent = 'تم تطبيق عملية Black and White.';
    });

    brightPlusBtn.addEventListener('click', function () {
      if (!processedImageData) return;

      // عملية زيادة السطوع: إضافة 50 إلى كل قناة لونية
      // المعادلة: NewValue = min(OldValue + 50, 255)
      const pixels = processedImageData.data;
      for (let i = 0; i < pixels.length; i += 4) {
        pixels[i] = clamp(pixels[i] + 50);
        pixels[i + 1] = clamp(pixels[i + 1] + 50);
        pixels[i + 2] = clamp(pixels[i + 2] + 50);
      }

      drawProcessedImage();
      status.textContent = 'تمت زيادة السطوع بمقدار 50.';
    });

    brightMinusBtn.addEventListener('click', function () {
      if (!processedImageData) return;

      // عملية تقليل السطوع: طرح 50 من كل قناة لونية
      // المعادلة: NewValue = max(OldValue - 50, 0)
      const pixels = processedImageData.data;
      for (let i = 0; i < pixels.length; i += 4) {
        pixels[i] = clamp(pixels[i] - 50);
        pixels[i + 1] = clamp(pixels[i + 1] - 50);
        pixels[i + 2] = clamp(pixels[i + 2] - 50);
      }

      drawProcessedImage();
      status.textContent = 'تم تقليل السطوع بمقدار 50.';
    });

    flipBtn.addEventListener('click', function () {
      if (!processedImageData) return;

      // عملية القلب الأفقي: تبديل البكسل الأيسر مع البكسل المقابل من اليمين
      // المعادلة: New(x, y) = Old(width - 1 - x, y)
      const width = processedImageData.width;
      const height = processedImageData.height;
      const source = processedImageData.data;
      const flipped = new Uint8ClampedArray(source.length);

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const sourceX = width - 1 - x;
          const destinationIndex = (y * width + x) * 4;
          const sourceIndex = (y * width + sourceX) * 4;

          flipped[destinationIndex] = source[sourceIndex];
          flipped[destinationIndex + 1] = source[sourceIndex + 1];
          flipped[destinationIndex + 2] = source[sourceIndex + 2];
          flipped[destinationIndex + 3] = source[sourceIndex + 3];
        }
      }

      processedImageData = new ImageData(flipped, width, height);
      drawProcessedImage();
      status.textContent = 'تم قلب الصورة أفقيًا.';
    });

    resetBtn.addEventListener('click', function () {
      if (!originalImageData) return;

      // عملية إعادة الضبط: نسخ المصفوفة الأصلية إلى المصفوفة المعدلة
      processedImageData = cloneImageData(originalImageData);
      drawProcessedImage();
      status.textContent = 'تمت إعادة الصورة إلى حالتها الأصلية.';
    });

    saveBtn.addEventListener('click', function () {
      if (!processedImageData) return;

      // عملية حفظ الصورة المعدلة: تحويل الـ Canvas إلى ملف PNG وتنزيله
      const downloadLink = document.createElement('a');
      downloadLink.download = 'processed-image.png';
      downloadLink.href = processedCanvas.toDataURL('image/png');
      downloadLink.click();
      status.textContent = 'تم حفظ الصورة المعدلة باسم processed-image.png.';
    });
