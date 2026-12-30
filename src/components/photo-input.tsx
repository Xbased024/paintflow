"use client";

import { useRef, useState } from "react";
import { maxPhotos, photoAccept, photoError, type Photo } from "@/lib/project";
import { Icon } from "./ui";

export function PhotoList({ photos, onRemove }: { photos: Photo[]; onRemove?: (url: string) => void }) {
  if (!photos.length) return null;
  return <ul className="photo-list">{photos.map(({ name, url }) => <li key={url}>
    {/* eslint-disable-next-line @next/next/no-img-element -- blob URLs stay in the browser */}
    <img src={url} alt={name}/>
    <span title={name}>{name}</span>
    {onRemove && <button className="icon-button remove-photo" type="button" aria-label={`Remove ${name}`} onClick={() => onRemove(url)}><Icon name="close" size={16}/></button>}
  </li>)}</ul>;
}

export function PhotoInput({ photos, setPhotos, createPhoto, releasePhoto, limit = maxPhotos }: {
  photos: Photo[];
  setPhotos: (photos: Photo[]) => void;
  createPhoto: (file: File) => Photo;
  releasePhoto: (url: string) => void;
  limit?: number;
}) {
  const [errors, setErrors] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  function add(files: FileList) {
    const next = [...photos];
    const messages = new Set<string>();
    for (const file of files) {
      const error = photoError(file);
      if (error) {
        messages.add(`${file.name}: ${error}`);
      } else if (next.length >= limit) {
        messages.add(`You can add up to ${limit} ${limit === 1 ? "photo" : "photos"}. Remove a photo to make room.`);
      } else {
        next.push(createPhoto(file));
      }
    }
    setErrors([...messages]);
    setPhotos(next);
  }

  return <div className="photo-input">
    <div className={`drop-zone${dragging ? " dragging" : ""}`} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => {
      event.preventDefault();
      setDragging(false);
      add(event.dataTransfer.files);
    }}>
      <Icon name="upload" size={22}/>
      <div><button type="button" className="text-link" onClick={() => fileInput.current?.click()}>Choose {limit === 1 ? "a photo" : "photos"}</button><span> or drag {limit === 1 ? "it" : "them"} here</span><small>JPG, PNG, WebP, GIF or AVIF. Up to 10 MB each.</small></div>
      <input ref={fileInput} type="file" accept={photoAccept} multiple={limit > 1} hidden onChange={(event) => {
        if (event.target.files) add(event.target.files);
        event.target.value = "";
      }}/>
    </div>
    {errors.length > 0 && <ul className="field-error photo-errors" role="alert">{errors.map((error) => <li key={error}>{error}</li>)}</ul>}
    <PhotoList photos={photos} onRemove={(url) => {
      releasePhoto(url);
      setPhotos(photos.filter((photo) => photo.url !== url));
      setErrors([]);
    }}/>
  </div>;
}
