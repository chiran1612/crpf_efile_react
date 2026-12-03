import { postApi, postListApi} from "../../../api/commonApi";

export const closeFileApi = async (payload) => {
    return await postApi("/api/file/close", payload);
};

export const getClosedFilesApi = async () => {
    const response = await postListApi(
        "/api/file/Closed",
        {
            start: 0,
            length: 100,
            draw: 1,
            search: "",
        }
    );

    console.log("Closed Files API response:", response);

    const records = response?.data?.data ?? [];

    return Array.isArray(records) ? records : [];
};
