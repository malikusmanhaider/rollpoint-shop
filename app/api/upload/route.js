import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import { getAdminFromRequest } from '@/lib/auth';

export async function POST(request) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) {
    return NextResponse.json({ ok: false, error: 'Forbidden: Admin access required.' }, { status: 403 });
  }

  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json({ ok: false, error: 'Cloudinary credentials not configured in .env.local' }, { status: 500 });
    }

    cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });

    const formData = await request.formData();
    const files = formData.getAll('images').length ? formData.getAll('images') : formData.getAll('image');
    if (!files || files.length === 0) {
      return NextResponse.json({ ok: false, error: 'No image file uploaded.' }, { status: 400 });
    }

    const uploadedUrls = [];
    for (const file of files) {
      if (typeof file === 'string') continue;
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'qarvan/products',
            resource_type: 'image',
            format: 'webp',
            transformation: [{ width: 1400, crop: 'limit', quality: 'auto' }],
          },
          (err, res) => (err ? reject(err) : resolve(res))
        );
        stream.end(buffer);
      });
      uploadedUrls.push(result.secure_url);
    }

    return NextResponse.json({
      ok: true,
      url: uploadedUrls[0],
      urls: uploadedUrls,
    });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json({ ok: false, error: err.message || 'Image upload failed.' }, { status: 500 });
  }
}

