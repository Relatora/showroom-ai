import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Leads\LeadActivityController::store
* @see app/Http/Controllers/Leads/LeadActivityController.php:14
* @route '/leads/{lead}/activities'
*/
export const store = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/leads/{lead}/activities',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Leads\LeadActivityController::store
* @see app/Http/Controllers/Leads/LeadActivityController.php:14
* @route '/leads/{lead}/activities'
*/
store.url = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return store.definition.url
            .replace('{lead}', parsedArgs.lead.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Leads\LeadActivityController::store
* @see app/Http/Controllers/Leads/LeadActivityController.php:14
* @route '/leads/{lead}/activities'
*/
store.post = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Leads\LeadActivityController::store
* @see app/Http/Controllers/Leads/LeadActivityController.php:14
* @route '/leads/{lead}/activities'
*/
const storeForm = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Leads\LeadActivityController::store
* @see app/Http/Controllers/Leads/LeadActivityController.php:14
* @route '/leads/{lead}/activities'
*/
storeForm.post = (args: { lead: number | { id: number } } | [lead: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

const activities = {
    store: Object.assign(store, store),
}

export default activities