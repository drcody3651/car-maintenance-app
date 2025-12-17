import { useState, useRef } from 'react';
import { MAINTENANCE_TYPES } from '../data/maintenanceTypes';
import { useImageUpload } from '../hooks/useImageUpload';

export default function MaintenanceForm({ vehicleId, vehicleMileage, onSubmit, onCancel, initialData }) {
  const fileInputRef = useRef(null);
  const { uploadMultipleImages, deleteImage, uploading } = useImageUpload();

  const getInitialTypes = () => {
    if (!initialData) return [];
    if (Array.isArray(initialData.types)) return initialData.types;
    if (initialData.type) return [initialData.type];
    return [];
  };

  const [formData, setFormData] = useState({
    types: getInitialTypes(),
    date: initialData?.date || new Date().toISOString().split('T')[0],
    mileage: initialData?.mileage ?? vehicleMileage ?? '',
    cost: initialData?.cost ?? '',
    shop: initialData?.shop ?? '',
    memo: initialData?.memo ?? '',
    images: initialData?.images || [],
  });

  const [newImages, setNewImages] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);

  const handleTypeToggle = (typeId) => {
    setFormData(prev => ({
      ...prev,
      types: prev.types.includes(typeId)
        ? prev.types.filter(t => t !== typeId)
        : [...prev.types, typeId]
    }));
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        alert('이미지 파일만 업로드 가능합니다.');
        return false;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('파일 크기는 5MB 이하만 가능합니다.');
        return false;
      }
      return true;
    });

    setNewImages(prev => [...prev, ...validFiles]);

    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrls(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeNewImage = (index) => {
    setNewImages(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = async (index) => {
    const imageToRemove = formData.images[index];
    if (imageToRemove?.path) {
      await deleteImage(imageToRemove.path);
    }
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.types.length === 0) {
      alert('정비 항목을 최소 1개 이상 선택해주세요.');
      return;
    }

    try {
      let uploadedImages = [...formData.images];

      if (newImages.length > 0) {
        const storagePath = `maintenance/${vehicleId}`;
        const results = await uploadMultipleImages(newImages, storagePath);
        uploadedImages = [...uploadedImages, ...results];
      }

      onSubmit({
        ...formData,
        images: uploadedImages,
        id: initialData?.id || Date.now().toString(),
        vehicleId,
        mileage: parseInt(formData.mileage, 10) || 0,
        cost: parseInt(formData.cost, 10) || 0,
      });
    } catch (err) {
      alert('이미지 업로드 중 오류가 발생했습니다.');
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          정비 항목 (복수 선택 가능)
        </label>
        <div className="grid grid-cols-2 gap-2">
          {MAINTENANCE_TYPES.map((type) => (
            <label
              key={type.id}
              className={"flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors " +
                (formData.types.includes(type.id)
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:bg-gray-50")}
            >
              <input
                type="checkbox"
                checked={formData.types.includes(type.id)}
                onChange={() => handleTypeToggle(type.id)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm">{type.name}</span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          정비 날짜
        </label>
        <input
          type="date"
          required
          value={formData.date}
          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          정비 시 주행거리 (km)
        </label>
        <input
          type="number"
          required
          min="0"
          value={formData.mileage}
          onChange={(e) => setFormData({ ...formData, mileage: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          비용 (원)
        </label>
        <input
          type="number"
          min="0"
          value={formData.cost}
          onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
          placeholder="예: 80000"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          정비소
        </label>
        <input
          type="text"
          value={formData.shop}
          onChange={(e) => setFormData({ ...formData, shop: e.target.value })}
          placeholder="예: OO카센터"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          메모
        </label>
        <textarea
          value={formData.memo}
          onChange={(e) => setFormData({ ...formData, memo: e.target.value })}
          placeholder="추가 메모사항"
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* 이미지 업로드 섹션 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          이미지 첨부
        </label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleImageSelect}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-500 transition-colors"
        >
          {uploading ? '업로드 중...' : '이미지 선택 (최대 5MB)'}
        </button>

        {/* 기존 이미지 미리보기 */}
        {formData.images.length > 0 && (
          <div className="mt-2">
            <p className="text-xs text-gray-500 mb-1">기존 이미지:</p>
            <div className="grid grid-cols-4 gap-2">
              {formData.images.map((img, index) => (
                <div key={index} className="relative">
                  <img
                    src={img.url}
                    alt={`기존 이미지 ${index + 1}`}
                    className="w-full h-16 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(index)}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-600"
                  >
                    X
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 새 이미지 미리보기 */}
        {previewUrls.length > 0 && (
          <div className="mt-2">
            <p className="text-xs text-gray-500 mb-1">새 이미지:</p>
            <div className="grid grid-cols-4 gap-2">
              {previewUrls.map((url, index) => (
                <div key={index} className="relative">
                  <img
                    src={url}
                    alt={`새 이미지 ${index + 1}`}
                    className="w-full h-16 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-600"
                  >
                    X
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          disabled={uploading}
          className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium disabled:bg-gray-400"
        >
          {uploading ? '업로드 중...' : (initialData ? '수정' : '저장')}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={uploading}
          className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors font-medium disabled:bg-gray-100"
        >
          취소
        </button>
      </div>
    </form>
  );
}
