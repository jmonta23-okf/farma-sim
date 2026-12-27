import type { Role } from '../types/models';

/**
 * Etiqueta de «curs» que s'exporta a `meta.course` segons el perfil actiu.
 * S'usa de forma idèntica a `StudentDebrief` i a `ExportDialog`.
 */
export function courseLabelForRole(role: Role): string {
  switch (role) {
    case 'student_year1':
      return '1r curs';
    case 'student_year2':
      return '2n curs';
    case 'teacher':
      return 'Docent';
    default:
      return '';
  }
}
