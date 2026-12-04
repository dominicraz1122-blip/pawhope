import { useEffect, useRef, useState } from "react";
import LocationPicker from "../components/LocationPicker";

function ReportAnimal() {
  const videoRef = useRef(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [animalType, setAnimalType] = useState("Dog");
  const [coordinates, setCoordinates] = useState(null);
  const [locationText, setLocationText] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState("");
  const [submittedReport, setSubmittedReport] = useState(null);

  useEffect(() => {
    const videoEl = videoRef.current;
    return () => {
      const stream = videoEl?.srcObject;
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
        },
        audio: false,
      });

      videoRef.current.srcObject = stream;

      await videoRef.current.play();

      setCameraOpen(true);
    } catch (error) {
      console.error("Camera error:", error);
      alert("Unable to display the camera.");
    }
  };

  const takePhoto = () => {
    const video = videoRef.current;

    if (!video.videoWidth || !video.videoHeight) {
      alert("Camera is not ready yet. Please wait a moment.");
      return;
    }

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    setPhoto(canvas.toDataURL("image/png"));
  };

  const closeCamera = () => {
    const stream = videoRef.current?.srcObject;

    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }

    videoRef.current.srcObject = null;
    setCameraOpen(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    if (!coordinates && !locationText.trim()) {
      setFormError("Please pin a location on the map or enter an address.");
      return;
    }

    setSubmittedReport({
      animalType,
      coordinates,
      locationText: locationText.trim(),
      description: description.trim(),
      photo,
    });
  };

  return (
    <div className="page">
      <div className="page-header">
        <span className="page-eyebrow">RESCUE REPORT</span>
        <h1>Report a Stray Animal 🐶🐱</h1>
        <p>
          Take a photo and pin the exact location of a stray cat or dog that needs help.
        </p>
      </div>

      <form className="report-form" onSubmit={handleSubmit}>
        <div className="camera-trigger-row">
          <button
            type="button"
            className="btn secondary"
            onClick={openCamera}
          >
            📷 Open Camera
          </button>
        </div>

        {/* CAMERA */}
        <div
          className="camera-box"
          style={{
            display: cameraOpen ? "block" : "none",
          }}
        >
          <h3>Camera Preview</h3>

          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="camera-video"
          />

          <div className="camera-buttons">
            <button
              type="button"
              className="btn"
              onClick={takePhoto}
            >
              📸 Take Photo
            </button>

            <button
              type="button"
              className="btn secondary"
              onClick={closeCamera}
            >
              ❌ Close Camera
            </button>
          </div>
        </div>

        {/* CAPTURED PHOTO */}
        {photo && (
          <div className="photo-result">
            <h3>Captured Photo</h3>

            <img
              src={photo}
              alt="Captured animal"
            />
          </div>
        )}

        <label htmlFor="animal-type">Animal Type</label>

        <select
          id="animal-type"
          value={animalType}
          onChange={(e) => setAnimalType(e.target.value)}
        >
          <option value="Dog">Dog</option>
          <option value="Cat">Cat</option>
          <option value="Other">Other</option>
        </select>

        <label>Pin Location on Map</label>

        <LocationPicker
          coordinates={coordinates}
          locationText={locationText}
          onCoordinatesChange={setCoordinates}
          onLocationTextChange={setLocationText}
        />

        <label htmlFor="animal-description">Description</label>

        <textarea
          id="animal-description"
          rows="5"
          placeholder="Describe the animal..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {formError && (
          <p className="map-status" role="alert">
            {formError}
          </p>
        )}

        <button
          type="submit"
          className="btn btn-submit"
        >
          Submit Report
        </button>

      </form>

      {submittedReport && (
        <div className="report-confirmation" aria-live="polite">
          <h2>Report Ready 🐾</h2>
          <p>
            <strong>Animal:</strong> {submittedReport.animalType}
          </p>
          {submittedReport.locationText && (
            <p>
              <strong>Location:</strong> {submittedReport.locationText}
            </p>
          )}
          {submittedReport.coordinates && (
            <p>
              <strong>Pinned Coordinates:</strong>{" "}
              {submittedReport.coordinates.lat.toFixed(5)},{" "}
              {submittedReport.coordinates.lng.toFixed(5)}{" "}
              (
              <a
                href={`https://www.google.com/maps?q=${submittedReport.coordinates.lat},${submittedReport.coordinates.lng}`}
                target="_blank"
                rel="noreferrer"
              >
                View on Google Maps
              </a>
              )
            </p>
          )}
          {submittedReport.description && (
            <p>
              <strong>Description:</strong> {submittedReport.description}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default ReportAnimal;