
import { postListApi } from "../../../api/commonApi";

export const getAllCreatedFilesApi = async () => {
    const response = await postListApi(
        "/api/file/Created",
        {}
    );

    return response?.data?.data || [];
};
