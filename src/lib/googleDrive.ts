/**
 * Google Drive API Helpers for Greenfield School Digital Portal
 */

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  createdTime?: string;
  webViewLink?: string;
  webContentLink?: string;
}

/**
 * Searches for a folder or creates it if it doesn't exist
 */
export const getOrCreateFolder = async (folderName: string, accessToken: string): Promise<string> => {
  try {
    // 1. Search for existing folder
    const q = `name = '${folderName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id, name)`;
    
    const searchRes = await fetch(searchUrl, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    
    if (!searchRes.ok) {
      throw new Error(`Failed to search folder: ${searchRes.statusText}`);
    }
    
    const searchData = await searchRes.json();
    if (searchData.files && searchData.files.length > 0) {
      return searchData.files[0].id;
    }

    // 2. Folder does not exist, create it
    const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder'
      })
    });

    if (!createRes.ok) {
      throw new Error(`Failed to create folder: ${createRes.statusText}`);
    }

    const createData = await createRes.json();
    return createData.id;
  } catch (error) {
    console.error('Error in getOrCreateFolder:', error);
    throw error;
  }
};

/**
 * Lists files inside a specific Google Drive folder
 */
export const listFilesInFolder = async (folderId: string, accessToken: string): Promise<DriveFile[]> => {
  try {
    const q = `'${folderId}' in parents and trashed = false`;
    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id, name, mimeType, size, createdTime, webViewLink, webContentLink)&orderBy=createdTime desc`;
    
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    if (!res.ok) {
      throw new Error(`Failed to list files: ${res.statusText}`);
    }

    const data = await res.json();
    return data.files || [];
  } catch (error) {
    console.error('Error listing files in folder:', error);
    return [];
  }
};

/**
 * Uploads a real file object to Google Drive
 */
export const uploadFileToDrive = async (
  file: File, 
  folderId: string, 
  accessToken: string
): Promise<DriveFile> => {
  try {
    const metadata = {
      name: file.name,
      mimeType: file.type || 'application/octet-stream',
      parents: [folderId]
    };

    const formData = new FormData();
    formData.append(
      'metadata', 
      new Blob([JSON.stringify(metadata)], { type: 'application/json' })
    );
    formData.append('file', file);

    const uploadUrl = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,createdTime,webViewLink,webContentLink';
    
    const res = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`
      },
      body: formData
    });

    if (!res.ok) {
      throw new Error(`Upload failed: ${res.statusText}`);
    }

    return await res.json();
  } catch (error) {
    console.error('Error uploading file to Drive:', error);
    throw error;
  }
};

/**
 * Uploads a text/JSON as a mock file to Google Drive (if no real file object is provided)
 */
export const uploadMockFileToDrive = async (
  fileName: string,
  content: string,
  mimeType: string,
  folderId: string,
  accessToken: string
): Promise<DriveFile> => {
  try {
    const metadata = {
      name: fileName,
      mimeType: mimeType,
      parents: [folderId]
    };

    const formData = new FormData();
    formData.append(
      'metadata',
      new Blob([JSON.stringify(metadata)], { type: 'application/json' })
    );
    formData.append('file', new Blob([content], { type: mimeType }));

    const uploadUrl = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,createdTime,webViewLink,webContentLink';
    
    const res = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`
      },
      body: formData
    });

    if (!res.ok) {
      throw new Error(`Mock upload failed: ${res.statusText}`);
    }

    return await res.json();
  } catch (error) {
    console.error('Error uploading mock file to Drive:', error);
    throw error;
  }
};
