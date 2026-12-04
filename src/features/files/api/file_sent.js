
import { postListApi } from "../../../api/commonApi";

/* SENT FILES LIST */
export const getSentFilesListApi = (params = {}) =>
  postListApi("/api/file/Sent", params);
