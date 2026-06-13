import React, { useRef, useState } from 'react';
import { Link2, Upload, Loader2, ImageOff } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { admin as adminApi } from '../lib/api';
import { toast } from '../hooks/use-toast';

/**
 * Reusable image picker.
 * Props:
 *  - value (string): current image URL.
 *  - onChange (fn): called with the new URL string.
 *  - label (string): label above the field (optional).
 *  - testIdPrefix (string): prefix for data-testid attributes.
 */
const ImagePicker = ({ value = '', onChange, label, testIdPrefix = 'image-picker' }) => {
  const [tab, setTab] = useState('url');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Format invalide', description: 'Choisissez un fichier image.', variant: 'destructive' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'Fichier trop volumineux', description: 'Maximum 5 Mo.', variant: 'destructive' });
      return;
    }
    setUploading(true);
    try {
      const { url } = await adminApi.upload(file);
      onChange?.(url);
      toast({ title: 'Image téléversée', description: file.name });
    } catch (err) {
      toast({ title: 'Échec du téléversement', description: err.message, variant: 'destructive' });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2" data-testid={`${testIdPrefix}-root`}>
      {label && <p className="text-sm font-semibold">{label}</p>}

      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <TabsList className="grid grid-cols-2 w-full">
          <TabsTrigger value="url" data-testid={`${testIdPrefix}-tab-url`}>
            <Link2 className="w-3.5 h-3.5 mr-1.5" /> URL
          </TabsTrigger>
          <TabsTrigger value="upload" data-testid={`${testIdPrefix}-tab-upload`}>
            <Upload className="w-3.5 h-3.5 mr-1.5" /> Depuis mes fichiers
          </TabsTrigger>
        </TabsList>

        <TabsContent value="url" className="mt-3">
          <Input
            value={value || ''}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder="https://..."
            data-testid={`${testIdPrefix}-url-input`}
          />
        </TabsContent>

        <TabsContent value="upload" className="mt-3">
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/jpg,image/gif,image/webp,image/svg+xml"
            className="hidden"
            onChange={handleFile}
            data-testid={`${testIdPrefix}-file-input`}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="w-full"
            data-testid={`${testIdPrefix}-file-btn`}
          >
            {uploading ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Téléversement...</>
            ) : (
              <><Upload className="w-4 h-4 mr-2" /> Choisir une image (max 5 Mo)</>
            )}
          </Button>
        </TabsContent>
      </Tabs>

      {/* Preview */}
      <div className="mt-2 p-3 rounded-lg border border-border bg-muted/30 flex items-center gap-3 min-h-[64px]">
        {value ? (
          <img
            src={value}
            alt="Aperçu"
            className="max-h-14 max-w-32 object-contain rounded"
            onError={(e) => { e.target.style.display = 'none'; }}
            data-testid={`${testIdPrefix}-preview`}
          />
        ) : (
          <span className="flex items-center gap-2 text-xs text-muted-foreground">
            <ImageOff className="w-4 h-4" /> Aucune image
          </span>
        )}
        {value && (
          <span className="text-[10px] text-muted-foreground truncate flex-1">{value}</span>
        )}
      </div>
    </div>
  );
};

export default ImagePicker;
