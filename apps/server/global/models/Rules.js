const mongoose = require("mongoose");

/**
 * Helper function to create a schema for permissions.
 * @author Med Aziz Guennichi
 * @param {Array<string>} permissions - List of permission types.
 * @returns {Object} - Schema object with permissions set to Boolean and default value false.
 */
const createPermissionSchema = (permissions) => {
  const schema = {};
  permissions.forEach(permission => {
    schema[permission] = { type: Boolean, default: false };
  });
  return schema;
};

/**
 * Mongoose schema definition for rules.
 * Each section has its own set of permissions defined using the createPermissionSchema helper function.
 */
const ruleSchema = new mongoose.Schema({
  user: { type: mongoose.Types.ObjectId, ref: "User" },
  gestionProjet: createPermissionSchema(['create', 'update', 'delete', 'import', 'export']),
  gestionCharge: createPermissionSchema(['read', 'create', 'update', 'delete', 'import', 'export']),
  devis: createPermissionSchema(['read', 'create', 'update']),
  facture: createPermissionSchema(['read', 'create', 'update']),
  inscription: createPermissionSchema(['read', 'create', 'update', 'delete']),
  parametre: createPermissionSchema(['read']),
  collaborateur: createPermissionSchema(['create', 'update', 'delete', 'import', 'export']),
  instructor: createPermissionSchema(['read', 'create', 'update', 'delete', 'import', 'export']),
  responsableB2B: createPermissionSchema(['read', 'create', 'update', 'delete', 'import', 'export']),
  responsableB2C: createPermissionSchema(['read', 'create', 'update', 'delete', 'import', 'export']),
  students: createPermissionSchema(['read', 'create', 'update', 'delete', 'import', 'export']),
  demande: createPermissionSchema(['read', 'create', 'update', 'delete', 'import', 'export']),
  events: createPermissionSchema(['read', 'create', 'update', 'delete', 'import', 'export']),
  plansDeEtude: createPermissionSchema(['read', 'create', 'update', 'delete', 'import', 'export']),
  subjects: createPermissionSchema(['read', 'create', 'update', 'delete', 'import', 'export']),
  classe: createPermissionSchema(['read', 'create', 'update', 'delete', 'import', 'export']),
  classeDetails: createPermissionSchema(['read']),
  planification: createPermissionSchema(['read', 'create', 'update', 'delete', 'export']),
  releveDeNote: createPermissionSchema(['read', 'create', 'update', 'delete', 'export']),
  bibliotheque: createPermissionSchema(['read', 'create', 'update', 'delete']),
  elimination: createPermissionSchema(['read', 'update']),
  validationDePointage: createPermissionSchema(['read', 'update']),
  presence: createPermissionSchema(['read', 'update']),
});

const Rules = mongoose.model("Rule", ruleSchema, "rules", { strict: false });
module.exports = Rules;
