export interface BaseModel<I> {
  id: I,
  createdAt: Date ,
  updatedAt: Date
}

export interface BaseStringModel extends BaseModel<string> {

}

export interface BaseNumberModel extends BaseModel<number> {

}
