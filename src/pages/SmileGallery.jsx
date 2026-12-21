import Gallery from "../features/Gallery";
export default function SmileGallery() {
  return (
    <>
      <section className="studio">
        <div className="rise">
          <small className="label">AI images · Fictional stories</small>
          <h1>
            Smile <em>gallery.</em>
          </h1>
        </div>
        <Gallery />
        <p className="caseNotice">
          AI-generated images and fictional stories. These examples do not show
          Luma patients or predict individual results.
        </p>
      </section>
    </>
  );
}
