export interface BaseModel<I> {
  id: I,
  createdAt: Date | string,
  updatedAt: Date | string
}

export interface BaseStringModel extends BaseModel<string> {

}

export interface BaseNumberModel extends BaseModel<number> {

}
