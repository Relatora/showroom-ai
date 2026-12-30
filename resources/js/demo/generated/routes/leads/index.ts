import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
import stage from './stage'
import activities from './activities'
/**
* @see \App\Http\Controllers\Leads\LeadController::index
* @see app/Http/Controllers/Leads/LeadController.php:29
* @route '/leads'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/leads',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Leads\LeadController::index
* @see app/Http/Controllers/Leads/LeadController.php:29
* @route '/leads'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Leads\LeadController::index
* @see app/Http/Controllers/Leads/LeadController.php:29
* @route '/leads'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Leads\LeadController::index
* @see app/Http/Controllers/Leads/LeadController.php:29
* @route '/leads'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Leads\LeadController::index
* @see app/Http/Controllers/Leads/LeadController.php:29
* @route '/leads'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Leads\LeadController::index
* @see app/Http/Controllers/Leads/LeadController.php:29
* @route '/leads'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Leads\LeadController::index
* @see app/Http/Controllers/Leads/LeadController.php:29
* @route '/leads'
*/
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

/**
* @see \App\Http\Controllers\Leads\LeadController::store
* @see app/Http/Controllers/Leads/LeadController.php:86
* @route '/leads'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/leads',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Leads\LeadController::store
* @see app/Http/Controllers/Leads/LeadController.php:86
* @route '/leads'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Leads\LeadController::store
* @see app/Http/Controllers/Leads/LeadController.php:86
* @route '/leads'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Leads\LeadController::store
* @see app/Http/Controllers/Leads/LeadController.php:86
* @route '/leads'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Leads\LeadController::store
* @see app/Http/Controllers/Leads/LeadController.php:86
* @route '/leads'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Leads\LeadController::show
* @see app/Http/Controllers/Leads/LeadController.php:62
* @route '/leads/{lead}'
*/
export const show = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/leads/{lead}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Leads\LeadController::show
* @see app/Http/Controllers/Leads/LeadController.php:62
* @route '/leads/{lead}'
*/
show.url = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { lead: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { lead: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            lead: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        lead: typeof args.lead === 'object'
        ? args.lead.id
        : args.lead,
    }

    return show.definition.url
            .replace('{lead}', parsedArgs.lead.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Leads\LeadController::show
* @see app/Http/Controllers/Leads/LeadController.php:62
* @route '/leads/{lead}'
*/
show.get = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Leads\LeadController::show
* @see app/Http/Controllers/Leads/LeadController.php:62
* @route '/leads/{lead}'
*/
show.head = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Leads\LeadController::show
* @see app/Http/Controllers/Leads/LeadController.php:62
* @route '/leads/{lead}'
*/
const showForm = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Leads\LeadController::show
* @see app/Http/Controllers/Leads/LeadController.php:62
* @route '/leads/{lead}'
*/
showForm.get = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Leads\LeadController::show
* @see app/Http/Controllers/Leads/LeadController.php:62
* @route '/leads/{lead}'
*/
showForm.head = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

/**
* @see \App\Http\Controllers\Leads\LeadController::update
* @see app/Http/Controllers/Leads/LeadController.php:98
* @route '/leads/{lead}'
*/
export const update = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put","patch"],
    url: '/leads/{lead}',
} satisfies RouteDefinition<["put","patch"]>

/**
* @see \App\Http\Controllers\Leads\LeadController::update
* @see app/Http/Controllers/Leads/LeadController.php:98
* @route '/leads/{lead}'
*/
update.url = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { lead: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { lead: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            lead: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        lead: typeof args.lead === 'object'
        ? args.lead.id
        : args.lead,
    }

    return update.definition.url
            .replace('{lead}', parsedArgs.lead.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Leads\LeadController::update
* @see app/Http/Controllers/Leads/LeadController.php:98
* @route '/leads/{lead}'
*/
update.put = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Leads\LeadController::update
* @see app/Http/Controllers/Leads/LeadController.php:98
* @route '/leads/{lead}'
*/
update.patch = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Leads\LeadController::update
* @see app/Http/Controllers/Leads/LeadController.php:98
* @route '/leads/{lead}'
*/
const updateForm = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Leads\LeadController::update
* @see app/Http/Controllers/Leads/LeadController.php:98
* @route '/leads/{lead}'
*/
updateForm.put = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Leads\LeadController::update
* @see app/Http/Controllers/Leads/LeadController.php:98
* @route '/leads/{lead}'
*/
updateForm.patch = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

/**
* @see \App\Http\Controllers\Leads\LeadAssistantController::matches
* @see app/Http/Controllers/Leads/LeadAssistantController.php:28
* @route '/leads/{lead}/matches'
*/
export const matches = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: matches.url(args, options),
    method: 'post',
})

matches.definition = {
    methods: ["post"],
    url: '/leads/{lead}/matches',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Leads\LeadAssistantController::matches
* @see app/Http/Controllers/Leads/LeadAssistantController.php:28
* @route '/leads/{lead}/matches'
*/
matches.url = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { lead: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { lead: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            lead: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        lead: typeof args.lead === 'object'
        ? args.lead.id
        : args.lead,
    }

    return matches.definition.url
            .replace('{lead}', parsedArgs.lead.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Leads\LeadAssistantController::matches
* @see app/Http/Controllers/Leads/LeadAssistantController.php:28
* @route '/leads/{lead}/matches'
*/
matches.post = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: matches.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Leads\LeadAssistantController::matches
* @see app/Http/Controllers/Leads/LeadAssistantController.php:28
* @route '/leads/{lead}/matches'
*/
const matchesForm = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: matches.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Leads\LeadAssistantController::matches
* @see app/Http/Controllers/Leads/LeadAssistantController.php:28
* @route '/leads/{lead}/matches'
*/
matchesForm.post = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: matches.url(args, options),
    method: 'post',
})

matches.form = matchesForm

/**
* @see \App\Http\Controllers\Leads\LeadAssistantController::followUp
* @see app/Http/Controllers/Leads/LeadAssistantController.php:60
* @route '/leads/{lead}/follow-up'
*/
export const followUp = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: followUp.url(args, options),
    method: 'post',
})

followUp.definition = {
    methods: ["post"],
    url: '/leads/{lead}/follow-up',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Leads\LeadAssistantController::followUp
* @see app/Http/Controllers/Leads/LeadAssistantController.php:60
* @route '/leads/{lead}/follow-up'
*/
followUp.url = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { lead: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { lead: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            lead: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        lead: typeof args.lead === 'object'
        ? args.lead.id
        : args.lead,
    }

    return followUp.definition.url
            .replace('{lead}', parsedArgs.lead.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Leads\LeadAssistantController::followUp
* @see app/Http/Controllers/Leads/LeadAssistantController.php:60
* @route '/leads/{lead}/follow-up'
*/
followUp.post = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: followUp.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Leads\LeadAssistantController::followUp
* @see app/Http/Controllers/Leads/LeadAssistantController.php:60
* @route '/leads/{lead}/follow-up'
*/
const followUpForm = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: followUp.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Leads\LeadAssistantController::followUp
* @see app/Http/Controllers/Leads/LeadAssistantController.php:60
* @route '/leads/{lead}/follow-up'
*/
followUpForm.post = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: followUp.url(args, options),
    method: 'post',
})

followUp.form = followUpForm

const leads = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    show: Object.assign(show, show),
    update: Object.assign(update, update),
    stage: Object.assign(stage, stage),
    activities: Object.assign(activities, activities),
    matches: Object.assign(matches, matches),
    followUp: Object.assign(followUp, followUp),
}

export default leads