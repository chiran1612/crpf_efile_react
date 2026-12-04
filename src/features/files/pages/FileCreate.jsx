import FormController from "../../../components/common/FormController/FormController";
import useFileCreate from "../hooks/useFileCreate";
import { useAppTranslation } from "../../../hooks/useAppTranslation";
import "./css/FileCreate.css";
import "./css/FileCreateController.css";

export default function FileCreate() {
  const { t } = useAppTranslation();
  const {
    form,
    controllerKey,
    fields,
    error,
    success,
    generatedId,
    submitting,
    orderDetailsMessage,
    mainName,
    subjectName,
    languageName,
    handleValuesChange,
    handleSubmit,
    openGeneratedFile,
  } = useFileCreate();

  return (
    <div className="file-create-page" data-page="file-create">
      <header className="file-create-page-header">
        <div className="fc-breadcrumb">
          <span className="fc-breadcrumb-icon">▣</span>
          <strong>{t("efile.breadcrumb.efile")}</strong>
          <span className="fc-breadcrumb-separator">/</span>
          <strong className="fc-breadcrumb-current">{t("efile.btn.createnewefile")}</strong>
          <span className="fc-breadcrumb-dots">•••</span>
        </div>
        <span className="fc-live-indicator">
          <span className="fc-live-dot" /> {t("fc.live_preview")}
        </span>
      </header>

      <main className="file-create-layout">
        <section className="file-create-form-panel" aria-label={t("efile.header.newefiledata")}>
          <div className="fc-panel-header">
            <div>
              <strong>{t("efile.header.newefiledata")}</strong>
              <small>{t("ui.enter_file_details_to_generate_a_new_efile")}</small>
            </div>
            <span className="fc-panel-counter">01 / 02</span>
          </div>

          <div className="file-create-form">
            <div className="file-create-form-body">
              <div className="fc-section-title">
                <span>▣</span> {t("efile.header.metadata")}
              </div>

              <FormController
                key={controllerKey}
                fields={fields}
                initialValues={form}
                onValuesChange={handleValuesChange}
                onSubmit={handleSubmit}
                submitLabel={`▣ ${t("fc.generate")}`}
                resetLabel={t("fc.clear")}
                className="file-create-controller"
                formId="file-create-form"
                hideActions
              />

              {orderDetailsMessage && (
                <div className="fc-info-message">
                  <span>ⓘ</span>
                  {orderDetailsMessage}
                </div>
              )}

              {error && (
                <div className="fc-feedback fc-feedback-error" role="alert">
                  {error}
                </div>
              )}

              {success && (
                <div className="fc-feedback fc-feedback-success" role="status">
                  {success}
                </div>
              )}
            </div>

            <footer className="file-create-form-footer">
              <span className="fc-required-note">{t("fc.required_fields")}</span>
              <div className="fc-footer-actions">
                {generatedId && (
                  <button type="button" className="fc-open-button" onClick={openGeneratedFile}>
                    {t("fc.open_file")}
                  </button>
                )}
                <button
                  type="submit"
                  form="file-create-form"
                  className="fc-generate-button"
                  disabled={submitting}
                >
                  {submitting ? t("fc.generating") : `▣ ${t("fc.generate")}`}
                </button>
              </div>
            </footer>
          </div>
        </section>

        <section className="file-create-preview-panel" aria-label={t("efile.header.filepreview")}>
          <div className="fc-panel-header">
            <div>
              <strong>{t("efile.header.filepreview")}</strong>
              <small>{t("ui.automatically_updates_as_you_fill_the_form")}</small>
            </div>
            <span className="fc-preview-badge">
              <span className="fc-live-dot" />
              {t("fc.live")}
            </span>
          </div>

          <div className="file-create-preview-scroll">
            <article className="file-create-cover">
              <div className="fc-file-number-tag">
                <span>{t("fc.file_no_label")}</span>
                <strong>{form.fileNo.trim() || "—"}</strong>
              </div>

              <div className="fc-cover-identity">
                <div className="fc-cover-emblem" aria-label={t("ui.crpf_emblem_placeholder")}>
                  <span className="fc-emblem-star">✦</span>
                  <span className="fc-emblem-circle">CRPF</span>
                  <span className="fc-emblem-base">❧ ❧</span>
                </div>
                <h2>{t("app.header.crpf")}</h2>
                <h3>{t("app.header.ministry")}</h3>
                <p>{t("app.header.govt")}</p>
              </div>

              <div className="fc-preview-details">
                <div className="fc-preview-subject">
                  <strong>{t("efile.table.subject")}</strong>
                  <span className={subjectName ? "" : "fc-preview-placeholder"}>
                    {subjectName || t("fc.select_subcategory")}
                  </span>
                </div>

                <div className="fc-preview-references">
                  <div>
                    <strong>{t("efile.label.previousreferences")}:</strong>
                    <p className={form.previousReferences ? "" : "fc-preview-placeholder"}>
                      {form.previousReferences || t("fc.not_provided")}
                    </p>
                  </div>
                  <div>
                    <strong>{t("efile.label.laterreferences")}:</strong>
                    <p className={form.laterReferences ? "" : "fc-preview-placeholder"}>
                      {form.laterReferences || t("fc.not_provided")}
                    </p>
                  </div>
                </div>

                {form.remarks.trim() && (
                  <div className="fc-preview-remarks">
                    <strong>{t("efile.table.remarks")}:</strong>
                    <p>{form.remarks}</p>
                  </div>
                )}
              </div>

              <div className="fc-preview-meta">
                <span>
                  {form.fileType === "E"
                    ? t("efile.option.ordinaryfile")
                    : t("efile.option.dataformfile")}
                </span>
                <span>
                  {mainName || t("receipt.field.maincategory")}
                  {subjectName ? ` / ${subjectName}` : ""}
                </span>
                <span>{languageName || t("receipt.field.language")}</span>
              </div>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}