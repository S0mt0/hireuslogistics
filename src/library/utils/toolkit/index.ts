export const removeSchemaProps = (schemaProps: string[]) => {
  return (doc: any, ret: Record<string, any>) => {
    if (schemaProps) {
      schemaProps.forEach((prop) => delete ret[prop]);
    }

    delete ret.id;
    delete ret.__v;

    return ret;
  };
};

export const transformSchema = (schemaProps: string[]) => {
  return {
    virtuals: true,
    versionKey: false,
    transform: removeSchemaProps(schemaProps),
  };
};
