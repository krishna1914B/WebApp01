'use client';

import { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { uploadToCloudinary } from '../lib/cloudinary';
import { Upload, Image, Video, X, Play, Loader2 } from 'lucide-react';

export default function Album({ currentUser }) {
  const [uploads, setUploads] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    fetchUploads();
  }, []);

  const fetchUploads = async () => {
    try {
      const uploadsRef = collection(db, 'uploads');
      const q = query(uploadsRef, orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(q);
      const uploadsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUploads(uploadsData);
    } catch (error) {
      console.error('Error fetching uploads:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (files) => {
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const uploadPromises = Array.from(files).map(async (file) => {
        const result = await uploadToCloudinary(file);
        
        const uploadData = {
          url: result.url,
          publicId: result.publicId,
          resourceType: result.resourceType,
          uploaderUid: currentUser.uid,
          uploaderName: currentUser.displayName || currentUser.email,
          timestamp: new Date(),
          fileName: file.name,
          fileSize: file.size
        };

        return addDoc(collection(db, 'uploads'), uploadData);
      });

      await Promise.all(uploadPromises);
      fetchUploads(); // Refresh the uploads
    } catch (error) {
      console.error('Error uploading files:', error);
      alert('Error uploading files. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    handleFileUpload(files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const MediaItem = ({ upload }) => {
    const isVideo = upload.resourceType === 'video';
    
    return (
      <div className="group relative bg-gray-100 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
        <div className="aspect-square relative">
          {isVideo ? (
            <div className="relative w-full h-full">
              <video
                src={upload.url}
                className="w-full h-full object-cover"
                muted
                onMouseEnter={(e) => e.target.play()}
                onMouseLeave={(e) => e.target.pause()}
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20 opacity-0 group-hover:opacity-100 transition-opacity">
                <Play className="h-8 w-8 text-white" />
              </div>
            </div>
          ) : (
            <img
              src={upload.url}
              alt={upload.fileName}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          )}
          
          <div className="absolute top-2 right-2">
            {isVideo ? (
              <div className="bg-black bg-opacity-60 rounded-full p-1">
                <Video className="h-4 w-4 text-white" />
              </div>
            ) : (
              <div className="bg-black bg-opacity-60 rounded-full p-1">
                <Image className="h-4 w-4 text-white" />
              </div>
            )}
          </div>
        </div>
        
        <div className="p-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-900 truncate">
              {upload.uploaderName}
            </p>
            <p className="text-xs text-gray-500">
              {new Date(upload.timestamp.toDate()).toLocaleDateString()}
            </p>
          </div>
          <p className="text-xs text-gray-400 truncate mt-1">
            {upload.fileName}
          </p>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center mb-6">
          <Image className="h-5 w-5 text-blue-600 mr-2" />
          <h2 className="text-lg font-semibold text-gray-800">Album</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-square bg-gray-300 rounded-lg"></div>
              <div className="mt-2 space-y-2">
                <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Image className="h-5 w-5 text-blue-600 mr-2" />
          <h2 className="text-lg font-semibold text-gray-800">Album</h2>
          <span className="ml-2 text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
            {uploads.length}
          </span>
        </div>
      </div>

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-8 mb-6 transition-all duration-300 ${
          dragOver 
            ? 'border-blue-400 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div className="text-center">
          <Upload className={`mx-auto h-12 w-12 mb-4 ${dragOver ? 'text-blue-500' : 'text-gray-400'}`} />
          <div className="flex items-center justify-center">
            <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors">
              {uploading ? (
                <div className="flex items-center">
                  <Loader2 className="animate-spin -ml-1 mr-3 h-4 w-4" />
                  Uploading...
                </div>
              ) : (
                'Choose Files'
              )}
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e.target.files)}
                disabled={uploading}
              />
            </label>
          </div>
          <p className="mt-2 text-sm text-gray-500">
            Or drag and drop your photos and videos here
          </p>
        </div>
      </div>

      {/* Gallery Grid */}
      {uploads.length === 0 ? (
        <div className="text-center py-12">
          <Image className="mx-auto h-12 w-12 text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No uploads yet</h3>
          <p className="text-gray-500">Start sharing your photos and videos with friends!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {uploads.map((upload) => (
            <MediaItem key={upload.id} upload={upload} />
          ))}
        </div>
      )}
    </div>
  );
}