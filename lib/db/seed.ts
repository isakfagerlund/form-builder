import { db } from './index';
import { builderSchemas } from './schema';

const initialComponentRegistry = {
  fieldTypes: [
    {
      type: 'text',
      label: 'Text Input',
      jsonSchema: {
        type: 'string',
      },
      supportedValidations: ['minLength', 'maxLength', 'pattern'],
    },
    {
      type: 'email',
      label: 'Email Input',
      jsonSchema: {
        type: 'string',
        format: 'email',
      },
      supportedValidations: ['minLength', 'maxLength'],
    },
    {
      type: 'textarea',
      label: 'Text Area',
      jsonSchema: {
        type: 'string',
      },
      supportedValidations: ['minLength', 'maxLength'],
    },
    {
      type: 'select',
      label: 'Dropdown',
      jsonSchema: {
        type: 'string',
        enum: [],
      },
      supportedValidations: [],
    },
    {
      type: 'checkbox',
      label: 'Checkbox',
      jsonSchema: {
        type: 'boolean',
      },
      supportedValidations: [],
    },
  ],
};

async function seed() {
  console.log('Seeding builder schema v1.0.0...');

  await db.insert(builderSchemas).values({
    version: '1.0.0',
    componentRegistry: initialComponentRegistry,
    isActive: true,
  });

  console.log('Seed complete!');
}

seed()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
