const Quiz = require('../models/Quiz');
const { CenterFormationConfig } = require('../../global/models/ScholarityConfig');
const sanitizeHtml = require('sanitize-html');

const allowedRoles = ['company-admin', 'admin', 'editor', 'instructor'];

const sanitizeOptions = {
  allowedTags: [
    "address", "article", "aside", "footer", "header", "h1", "h2", "h3", "h4",
    "h5", "h6", "hgroup", "main", "nav", "section", "blockquote", "dd", "div",
    "dl", "dt", "figcaption", "figure", "hr", "li", "main", "ol", "p", "pre",
    "ul", "a", "abbr", "b", "bdi", "bdo", "br", "cite", "code", "data", "dfn",
    "em", "i", "kbd", "mark", "q", "rb", "rp", "rt", "rtc", "ruby", "s", "samp",
    "small", "span", "strong", "sub", "sup", "time", "u", "var", "wbr", "caption",
    "col", "colgroup", "table", "tbody", "td", "tfoot", "th", "thead", "tr"
  ],
  nonBooleanAttributes: [
    'abbr', 'accept', 'accept-charset', 'accesskey', 'action',
    'allow', 'alt', 'as', 'autocapitalize', 'autocomplete',
    'blocking', 'charset', 'cite', 'class', 'color', 'cols',
    'colspan', 'content', 'contenteditable', 'coords', 'crossorigin',
    'data', 'datetime', 'decoding', 'dir', 'dirname', 'download',
    'draggable', 'enctype', 'enterkeyhint', 'fetchpriority', 'for',
    'form', 'formaction', 'formenctype', 'formmethod', 'formtarget',
    'headers', 'height', 'hidden', 'high', 'href', 'hreflang',
    'http-equiv', 'id', 'imagesizes', 'imagesrcset', 'inputmode',
    'integrity', 'is', 'itemid', 'itemprop', 'itemref', 'itemtype',
    'kind', 'label', 'lang', 'list', 'loading', 'low', 'max',
    'maxlength', 'media', 'method', 'min', 'minlength', 'name',
    'nonce', 'optimum', 'pattern', 'ping', 'placeholder', 'popover',
    'popovertarget', 'popovertargetaction', 'poster', 'preload',
    'referrerpolicy', 'rel', 'rows', 'rowspan', 'sandbox', 'scope',
    'shape', 'size', 'sizes', 'slot', 'span', 'spellcheck', 'src',
    'srcdoc', 'srclang', 'srcset', 'start', 'step', 'style',
    'tabindex', 'target', 'title', 'translate', 'type', 'usemap',
    'value', 'width', 'wrap',
    // Event handlers
    'onauxclick', 'onafterprint', 'onbeforematch', 'onbeforeprint',
    'onbeforeunload', 'onbeforetoggle', 'onblur', 'oncancel',
    'oncanplay', 'oncanplaythrough', 'onchange', 'onclick', 'onclose',
    'oncontextlost', 'oncontextmenu', 'oncontextrestored', 'oncopy',
    'oncuechange', 'oncut', 'ondblclick', 'ondrag', 'ondragend',
    'ondragenter', 'ondragleave', 'ondragover', 'ondragstart',
    'ondrop', 'ondurationchange', 'onemptied', 'onended',
    'onerror', 'onfocus', 'onformdata', 'onhashchange', 'oninput',
    'oninvalid', 'onkeydown', 'onkeypress', 'onkeyup',
    'onlanguagechange', 'onload', 'onloadeddata', 'onloadedmetadata',
    'onloadstart', 'onmessage', 'onmessageerror', 'onmousedown',
    'onmouseenter', 'onmouseleave', 'onmousemove', 'onmouseout',
    'onmouseover', 'onmouseup', 'onoffline', 'ononline', 'onpagehide',
    'onpageshow', 'onpaste', 'onpause', 'onplay', 'onplaying',
    'onpopstate', 'onprogress', 'onratechange', 'onreset', 'onresize',
    'onrejectionhandled', 'onscroll', 'onscrollend',
    'onsecuritypolicyviolation', 'onseeked', 'onseeking', 'onselect',
    'onslotchange', 'onstalled', 'onstorage', 'onsubmit', 'onsuspend',
    'ontimeupdate', 'ontoggle', 'onunhandledrejection', 'onunload',
    'onvolumechange', 'onwaiting', 'onwheel'
  ],
  disallowedTagsMode: 'discard',
  allowedAttributes: {
    a: [ 'href', 'name', 'target' ],
    // We don't currently allow img itself by default, but
    // these attributes would make sense if we did.
    img: [ 'src', 'srcset', 'alt', 'title', 'width', 'height', 'loading' ]
  },
  // Lots of these won't come up by default because we don't allow them
  selfClosing: [ 'img', 'br', 'hr', 'area', 'base', 'basefont', 'input', 'link', 'meta' ],
  // URL schemes we permit
  allowedSchemes: [ 'http', 'https', 'ftp', 'mailto', 'tel' ],
  allowedSchemesByTag: {},
  allowedSchemesAppliedToAttributes: [ 'href', 'src', 'cite' ],
  allowProtocolRelative: true,
  enforceHtmlBoundary: false,
  parseStyleAttributes: true
};

module.exports = {
  async createQuiz(req, res) {
    const { title, subject, questionsData, totalAttempts, totalTimeTaken, successRate } = req.body;
    try {
      const user = req.user;
      if (!user || !allowedRoles.includes(user.role)) {
        return res.status(401).json({ message: 'Action non autorisée' });
      }

      const scholarityConfigId = req.query.scholarityConfigId;
      if (!scholarityConfigId) {
        return res.status(400).json({ message: 'scholarityConfigId est requis' });
      }

      // Check if a quiz with the same title already exists
      const existingQuiz = await Quiz.findOne({ title });
      if (existingQuiz) {
        return res.status(400).json({ message: 'Ce titre de quiz existe déjà. Veuillez choisir un titre différent.' });
      }

      // Sanitize and map questionsData to the embedded schema
      const questions = questionsData.map(data => ({
        question: sanitizeHtml(data.question, sanitizeOptions),
        options: data.options.map(option => ({
          text: sanitizeHtml(option.text, sanitizeOptions),
          correct: option.correct,
        })),
        explanation: sanitizeHtml(data.explanation || '', sanitizeOptions)
      }));

      // Create the quiz with sanitized questions
      const quiz = new Quiz({
        title,
        instructor: user._id,
        subject,
        scholarityConfigId,
        questions,
        totalAttempts: totalAttempts || 0,
        totalTimeTaken: totalTimeTaken || 0,
        successRate: successRate || 0,
      });

      // Save the quiz
      const savedQuiz = await quiz.save();

      // Update the ScholarityConfig to include the new quiz
      const config = await CenterFormationConfig.findById(scholarityConfigId);
      if (!config) {
        return res.status(404).json({ message: 'ScholarityConfig non trouvé' });
      }
      config.quizzes.push(savedQuiz._id);
      await config.save();

      return res.status(201).json({ message: 'Quiz créé avec succès.', savedQuiz });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erreur interne du serveur' });
    }
  },

  async getQuizzes(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      const quizzes = await Quiz.find({ scholarityConfigId }).populate('instructor subject');
      return res.status(200).json(quizzes);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erreur interne du serveur' });
    }
  },
  
  async getQuizById(req, res) {
    try {
      const { quizId } = req.params;
      const quiz = await Quiz.findById(quizId).populate('instructor subject');
      if (!quiz) {
        return res.status(404).json({ error: 'Quiz non trouvé' });
      }
      return res.status(200).json(quiz);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erreur interne du serveur' });
    }
  },
  
  async updateQuiz(req, res) {
    try {
      const { quizId } = req.params;
      const { title, subject, questionsData, totalAttempts, totalTimeTaken, successRate } = req.body;
      const user = req.user;
      if (!user || !allowedRoles.includes(user.role)) {
        return res.status(401).json({ message: 'Action non autorisée' });
      }
  
      const quiz = await Quiz.findById(quizId);
      if (!quiz) {
        return res.status(404).json({ error: 'Quiz non trouvé' });
      }
  
      // Vérifier si un quiz avec le même titre existe déjà, à l'exception de celui en cours de mise à jour
      const existingQuiz = await Quiz.findOne({ title, _id: { $ne: quizId } });
      if (existingQuiz) {
        return res.status(400).json({ message: 'Ce titre de quiz existe déjà. Veuillez choisir un titre différent.' });
      }
  
      quiz.title = title;
      quiz.subject = subject;
      quiz.totalAttempts = totalAttempts;
      quiz.totalTimeTaken = totalTimeTaken;
      quiz.successRate = successRate;
  
      // Sanitize and map questionsData to the embedded schema
      quiz.questions = questionsData.map(data => ({
        question: sanitizeHtml(data.question, sanitizeOptions),
        options: data.options.map(option => ({
          text: sanitizeHtml(option.text, sanitizeOptions),
          correct: option.correct,
        })),
        explanation: sanitizeHtml(data.explanation, sanitizeOptions)
      }));
  
      await quiz.save();
  
      return res.status(200).json({ message: 'Quiz mis à jour avec succès.', quiz });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erreur interne du serveur' });
    }
  },
  
  async deleteQuiz(req, res) {
    const { quizId } = req.params;
    try {
      const user = req.user;
      if (!user || !allowedRoles.includes(user.role)) {
        return res.status(401).json({ message: 'Action non autorisée' });
      }
  
      const quiz = await Quiz.findById(quizId);
      if (!quiz) {
        return res.status(404).json({ error: 'Quiz non trouvé' });
      }
  
      // Supprimer le quiz lui-même
      await quiz.deleteOne();
  
      const config = await CenterFormationConfig.findById(quiz.scholarityConfigId);
      if (!config) {
        return res.status(404).json({ message: 'ScholarityConfig non trouvé' });
      }
  
      // Retirer l'ID du quiz du tableau de quizzes dans la configuration
      config.quizzes.pull(quiz._id);
      await config.save();
  
      return res.status(200).json({ message: 'Quiz supprimé avec succès' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erreur interne du serveur' });
    }
  },
};
