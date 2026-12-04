let adapter = null;
export const configureOrderDetailsApi = (api) => { adapter = api; };
export const getOrderDetailsApi = () => adapter;
